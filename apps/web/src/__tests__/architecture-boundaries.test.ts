import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { leadDtoSchema } from '../features/leads/api/lead.contracts'
import { mapLeadDtoToDomain } from '../features/leads/api/lead.mapper'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const SRC_DIR = path.resolve(__dirname, '..')

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  const files = fs.readdirSync(dirPath)

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file)
    if (fs.statSync(fullPath).isDirectory()) {
      arrayOfFiles = getAllFiles(fullPath, arrayOfFiles)
    } else if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      arrayOfFiles.push(fullPath)
    }
  })

  return arrayOfFiles
}

describe('Automated Architectural Rule & Boundary Testing', () => {
  describe('Rule 1: shared/** must NEVER import from features/** or app/**', () => {
    it('verifies that no file in src/shared imports features or app', () => {
      const sharedDir = path.join(SRC_DIR, 'shared')
      const sharedFiles = getAllFiles(sharedDir)

      const violations: string[] = []

      sharedFiles.forEach((filePath) => {
        const content = fs.readFileSync(filePath, 'utf-8')
        const lines = content.split('\n')

        lines.forEach((line, lineNum) => {
          if (line.includes('import ') || line.includes('from ')) {
            // Check for forbidden imports
            if (
              line.includes('@/features') ||
              line.includes('@/app') ||
              line.includes('../features') ||
              line.includes('../../features') ||
              line.includes('../app')
            ) {
              violations.push(`${path.basename(filePath)}:${lineNum + 1} -> ${line.trim()}`)
            }
          }
        })
      })

      expect(violations).toEqual([])
    })
  })

  describe('Rule 2: Features must NOT deep-import internal files of other features', () => {
    it('verifies features only communicate through public API or app composition', () => {
      const featuresDir = path.join(SRC_DIR, 'features')
      const featureFolders = fs
        .readdirSync(featuresDir)
        .filter((f) => fs.statSync(path.join(featuresDir, f)).isDirectory())

      const violations: string[] = []

      featureFolders.forEach((feature) => {
        const currentSliceDir = path.join(featuresDir, feature)
        const sliceFiles = getAllFiles(currentSliceDir)

        sliceFiles.forEach((filePath) => {
          const content = fs.readFileSync(filePath, 'utf-8')
          const lines = content.split('\n')

          lines.forEach((line, lineNum) => {
            if (line.includes('import ') && line.includes('from ')) {
              featureFolders.forEach((otherFeature) => {
                if (otherFeature !== feature) {
                  // Prohibit deep-imports to internal folders like /ui/, /api/, /model/ of other features
                  const forbiddenPatterns = [
                    `@/features/${otherFeature}/ui`,
                    `@/features/${otherFeature}/api`,
                    `@/features/${otherFeature}/model`,
                    `../${otherFeature}/ui`,
                    `../../${otherFeature}/ui`,
                    `../${otherFeature}/api`,
                    `../../${otherFeature}/api`,
                    `../${otherFeature}/model`,
                    `../../${otherFeature}/model`,
                  ]

                  forbiddenPatterns.forEach((pattern) => {
                    if (line.includes(pattern)) {
                      violations.push(
                        `[${feature}] ${path.basename(filePath)}:${lineNum + 1} forbidden deep-import -> ${line.trim()}`
                      )
                    }
                  })
                }
              })
            }
          })
        })
      })

      expect(violations).toEqual([])
    })
  })

  describe('Rule 3: Public API Boundary Integrity', () => {
    it('verifies all feature slices have a valid public index.ts export', () => {
      const featuresDir = path.join(SRC_DIR, 'features')
      const featureFolders = fs
        .readdirSync(featuresDir)
        .filter((f) => fs.statSync(path.join(featuresDir, f)).isDirectory())

      featureFolders.forEach((feature) => {
        const indexPath = path.join(featuresDir, feature, 'index.ts')
        expect(
          fs.existsSync(indexPath),
          `Feature slice '${feature}' must expose a public index.ts boundary`
        ).toBe(true)

        const content = fs.readFileSync(indexPath, 'utf-8')
        expect(content.length).toBeGreaterThan(0)
      })
    })
  })

  describe('Rule 4: Schema vs Model vs Mapper Separation (Runtime Boundary)', () => {
    it('catches corrupted external payloads and blocks them from reaching domain models', () => {
      const corruptedBackendPayload = {
        id: 'corrupt-lead-99',
        companyName: 'Faulty Corp',
        // Missing companyColor
        // Missing brandBadge
        leadType: 'Corrupted data',
      }

      // 1. Zod contract parser MUST reject the dirty payload
      expect(() => leadDtoSchema.parse(corruptedBackendPayload)).toThrow()
    })

    it('sanitizes well-formed external DTOs into predictable domain models via mapper', () => {
      const rawApiPayload = {
        id: 'lead-real-01',
        companyName: 'Stripe',
        companyColor: '#635BFF',
        logoText: 'S',
        brandBadge: {
          priority: 'high',
          label: 'High Priority',
          score: '9/10',
        },
        leadType: 'Enterprise',
        extractedDate: '15 Oct 2026',
        title: 'Global Payment Gateway Expansion',
        description: 'Fintech division automating regional merchant outreach.',
        isResolved: undefined, // Notice undefined in raw external API
      }

      // 1. Parse at boundary with Zod
      const validatedDto = leadDtoSchema.parse(rawApiPayload)
      expect(validatedDto.isResolved).toBe(false) // Default applied

      // 2. Map DTO to pure domain model
      const domainLead = mapLeadDtoToDomain(validatedDto)

      // 3. Verify domain model invariants
      expect(domainLead.id).toBe('lead-real-01')
      expect(domainLead.isResolved).toBe(false)
      expect(domainLead.companyName).toBe('Stripe')
    })
  })

  describe('Rule 5: Zero Circular Spinners & Mandatory Skeleton Loading', () => {
    it('verifies that no feature UI component contains generic circular spinners', () => {
      const featuresDir = path.join(SRC_DIR, 'features')
      const allFeatureFiles = getAllFiles(featuresDir)

      const violations: string[] = []

      allFeatureFiles.forEach((filePath) => {
        if (filePath.endsWith('.tsx')) {
          const content = fs.readFileSync(filePath, 'utf-8')
          // Forbidden circular spinner patterns in UI components
          if (content.includes('animate-spin') || content.includes('<circle') && content.includes('spinner')) {
            violations.push(
              `${path.relative(SRC_DIR, filePath)} contains forbidden circular spinner loader`
            )
          }
        }
      })

      expect(violations).toEqual([])
    })

    it('verifies that shared UI exports the standard Skeleton primitive', () => {
      const sharedUiIndex = path.join(SRC_DIR, 'shared', 'ui', 'index.ts')
      const content = fs.readFileSync(sharedUiIndex, 'utf-8')

      expect(content).toContain('export { Skeleton }')
      expect(content).toContain('export type { SkeletonProps }')
    })

    it('verifies that LeadsView implements skeleton loading state for async data', () => {
      const leadsViewPath = path.join(SRC_DIR, 'features', 'leads', 'ui', 'LeadsView.tsx')
      const content = fs.readFileSync(leadsViewPath, 'utf-8')

      expect(content).toContain('LeadCardSkeleton')
      expect(content).toContain('isLoading')
      expect(content).toContain('Array.from({ length: 6 })')
    })
  })

  describe('Rule 6: Mandatory Component Reuse Governance & Core Primitives', () => {
    it('verifies that AGENTS.md mandates component reuse and user confirmation', () => {
      const agentsMdPath = path.resolve(SRC_DIR, '..', '..', '..', 'AGENTS.md')
      const content = fs.readFileSync(agentsMdPath, 'utf-8')

      expect(content).toContain('MANDATORY Component Reuse')
      expect(content).toContain('@/shared/ui')
      expect(content).toContain('MUST confirm with the user')
    })

    it('verifies that shared UI exports all core primitives', () => {
      const sharedUiIndex = path.join(SRC_DIR, 'shared', 'ui', 'index.ts')
      const content = fs.readFileSync(sharedUiIndex, 'utf-8')

      expect(content).toContain('BrandLogo')
      expect(content).toContain('StatusBadge')
      expect(content).toContain('ActionButton')
      expect(content).toContain('IconButton')
      expect(content).toContain('Skeleton')
    })
  })
})

