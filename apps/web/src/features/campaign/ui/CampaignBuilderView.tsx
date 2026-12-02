import React, { useState, useEffect, useMemo } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useNexLeadsStore } from '@/features/store'
import { ActionButton, usePageHeader } from '@/shared/ui'
import { CampaignBreadcrumbStepper } from './CampaignBreadcrumbStepper'
import { CampaignTableView } from './CampaignTableView'
import { CampaignDetailModal } from './CampaignDetailModal'
import { CampaignLeadExplorerStage } from './CampaignLeadExplorerStage'
import { CampaignOutreachStudioStage } from './CampaignOutreachStudioStage'
import { CampaignInboxStage } from './CampaignInboxStage'

export interface CampaignBuilderViewProps {
  initialStage?: 1 | 2 | 3 | 4
  onNavigateToInbox?: () => void
  onStageChange?: (stage: 1 | 2 | 3 | 4) => void
}

export const CampaignBuilderView: React.FC<CampaignBuilderViewProps> = ({
  initialStage = 1,
  onNavigateToInbox,
  onStageChange,
}) => {
  const { state, createCampaignDraft } = useNexLeadsStore()

  const [currentStage, setCurrentStage] = useState<1 | 2 | 3 | 4>(initialStage)

  useEffect(() => {
    setCurrentStage(initialStage)
  }, [initialStage])

  const changeStage = (nextStage: 1 | 2 | 3 | 4) => {
    setCurrentStage(nextStage)
    onStageChange?.(nextStage)
  }

  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false)

  const [selectedModalCampaignId, setSelectedModalCampaignId] = useState<string>(
    state.campaign.id || 'cikarang-precision'
  )

  const headerActions = useMemo(() => {
    const backLabel =
      currentStage === 2
        ? 'Campaign'
        : currentStage === 3
          ? 'Lead Explorer'
          : 'Outreach Studio'
    const nextLabel =
      currentStage === 1
        ? 'Lead Explorer'
        : currentStage === 2
          ? 'Outreach Studio'
          : 'Inbox'

    return (
      <div className="flex items-center gap-2 shrink-0">
        {currentStage > 1 && (
          <ActionButton
            variant="outline"
            icon={<ArrowLeft className="w-4 h-4" aria-hidden="true" />}
            onClick={() =>
              changeStage(currentStage === 4 ? 3 : currentStage === 3 ? 2 : 1)
            }
            className="min-h-[44px] px-4 text-xs sm:text-sm font-semibold border-stone-400 text-stone-900 hover:bg-stone-100"
          >
            {backLabel}
          </ActionButton>
        )}

        {currentStage > 1 && currentStage < 4 ? (
          <ActionButton
            variant="primary"
            onClick={() =>
              changeStage(currentStage === 2 ? 3 : 4)
            }
            className="min-h-[44px] px-5 text-xs sm:text-sm font-semibold"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </ActionButton>
        ) : currentStage === 4 && onNavigateToInbox ? (
          <ActionButton
            variant="brand"
            onClick={onNavigateToInbox}
            className="min-h-[44px] px-5 text-xs sm:text-sm font-semibold bg-[#007B8A] hover:bg-[#00636F] active:bg-[#005560]"
          >
            <span>Sales Inbox</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </ActionButton>
        ) : null}
      </div>
    )
  }, [currentStage, onNavigateToInbox])

  usePageHeader({
    category:
      currentStage === 1
        ? 'Stage 1 • Campaign Directory & Management'
        : currentStage === 2
          ? 'Stage 2 • Lead Explorer & Qualified Prospects'
          : currentStage === 3
            ? 'Stage 3 • Outreach Studio & Message Automation'
            : 'Stage 4 • Campaign Inbox & Sent Outreach',
    title: 'Campaign Builder & ICP Definition',
    subtitle:
      'Tentukan produk dan kriteria ICP sebelum menjalankan discovery.',
    actions: headerActions,
  })

  return (
    <div className="w-full flex flex-col gap-6 max-w-[1600px] mx-auto pb-8">
      <CampaignBreadcrumbStepper
        currentStage={currentStage}
        onSelectStage={changeStage}
        activeCampaignName={state.campaign.name}
      />

      {currentStage === 1 && (
        <>
          <CampaignTableView
            onOpenDetailModal={(campId) => {
              setSelectedModalCampaignId(campId)
              setIsDetailModalOpen(true)
            }}
            onCreateNewCampaign={() => {
              const newId = createCampaignDraft()
              setSelectedModalCampaignId(newId)
              setIsDetailModalOpen(true)
            }}
            onNavigateToStage={changeStage}
          />

          {isDetailModalOpen && (
            <CampaignDetailModal
              key={selectedModalCampaignId}
              isOpen={isDetailModalOpen}
              onClose={() => setIsDetailModalOpen(false)}
              campaignId={selectedModalCampaignId}
              onNavigateToLeads={() => {
                setIsDetailModalOpen(false)
                changeStage(2)
              }}
            />
          )}
        </>
      )}

      {currentStage === 2 && (
        <CampaignLeadExplorerStage
          onProceedToOutreach={() => changeStage(3)}
        />
      )}

      {currentStage === 3 && (
        <CampaignOutreachStudioStage
          onProceedToInbox={() => changeStage(4)}
        />
      )}

      {currentStage === 4 && (
        <CampaignInboxStage
          onBackToOutreach={() => changeStage(3)}
          onNavigateToSalesInbox={onNavigateToInbox}
        />
      )}
    </div>
  )
}
