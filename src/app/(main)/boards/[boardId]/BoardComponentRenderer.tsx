import { Column, Text } from '@umami/react-zen';
import { memo } from 'react';
import { Empty } from '@/components/common/Empty';
import { useMessages } from '@/components/hooks';
import type { BoardComponentConfig } from '@/lib/types';
import { getComponentDefinition } from '../boardComponentRegistry';

function BoardComponentRendererComponent({
  config,
  websiteId,
  entityType,
}: {
  config: BoardComponentConfig;
  websiteId?: string;
  entityType?: string;
}) {
  const { t, messages } = useMessages();
  const definition = getComponentDefinition(config.type);

  if (!definition) {
    return (
      <Column alignItems="center" justifyContent="center" width="100%" height="100%">
        <Text color="muted">{t(messages.noDataAvailable)}</Text>
      </Column>
    );
  }

  const Component =
    (entityType && definition.componentByEntityType?.[entityType]) || definition.component;

  if (!websiteId && definition.requiresWebsite !== false) {
    return <Empty message={t(messages.selectBoardEntityFirst)} />;
  }

  return <Component {...(websiteId ? { websiteId } : {})} {...config.props} />;
}

export const BoardComponentRenderer = memo(
  BoardComponentRendererComponent,
  (prevProps, nextProps) =>
    prevProps.websiteId === nextProps.websiteId &&
    prevProps.entityType === nextProps.entityType &&
    prevProps.config === nextProps.config,
);

BoardComponentRenderer.displayName = 'BoardComponentRenderer';
