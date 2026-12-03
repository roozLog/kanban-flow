import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { COLLAPSED_CARD_LIMIT } from '../constants';
import type { Card, Column as ColumnType } from '../types/board';
import { SortableCard } from './Card';
import { ColumnMenu } from './ColumnMenu';
import { PlusIcon } from './Icons';
import { isFiltering, matchesFilter, type CardFilter } from '../utils/filter';

interface ColumnProps {
  column: ColumnType;
  filter: CardFilter;
  isDone: boolean;
  expanded: boolean;
  onOpenCard: (card: Card) => void;
  onAddCard: (columnId: number) => void;
  onRenameColumn: (column: ColumnType) => void;
  onDeleteColumn: (column: ColumnType) => void;
  onToggleExpand: (columnId: number) => void;
}

export function Column({
  column,
  filter,
  isDone,
  expanded,
  onOpenCard,
  onAddCard,
  onRenameColumn,
  onDeleteColumn,
  onToggleExpand,
}: ColumnProps) {
  // 필터 중에는 일치하는 카드를 접지 않고 모두 보여주고, 헤더는 "일치/전체"로 표시한다
  const filtering = isFiltering(filter);

  // 컬럼은 제목 영역을 잡아 끈다. 드롭 영역이기도 해서 비어 있는 컬럼에도 카드를 놓을 수 있다.
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging, isOver, active } =
    useSortable({ id: `col-${column.id}`, disabled: { draggable: filtering, droppable: false } });
  const cardOver = isOver && String(active?.id).startsWith('card-');
  const matched = filtering ? column.cards.filter((c) => matchesFilter(c, isDone, filter)) : column.cards;

  // 카드가 한도보다 많을 때만 접기/펼치기가 의미가 있다
  const collapsible = !filtering && column.cards.length > COLLAPSED_CARD_LIMIT;
  const visibleCards = collapsible && !expanded ? matched.slice(0, COLLAPSED_CARD_LIMIT) : matched;
  const hiddenCount = matched.length - visibleCards.length;

  return (
    <section
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      aria-label={column.title}
      className={`column${cardOver ? ' column--over' : ''}${isDragging ? ' column--placeholder' : ''}`}
    >
      <div className="column__head">
        <div
          ref={setActivatorNodeRef}
          className={`column__handle${filtering ? '' : ' column__handle--draggable'}`}
          {...attributes}
          {...listeners}
          aria-label={`${column.title} 컬럼 순서 이동`}
        >
          <h2 className="column__title" title={column.title}>
            {column.title}
          </h2>
          <span className="column__count">
            {filtering ? `${matched.length}/${column.cards.length}` : column.cards.length}
          </span>
        </div>
        <div className="column__actions">
          <button
            type="button"
            className="column__icon-btn"
            aria-label={`${column.title} 컬럼에 카드 추가`}
            title="카드 추가 (맨 끝에 추가됩니다)"
            onClick={() => onAddCard(column.id)}
          >
            <PlusIcon />
          </button>
          <ColumnMenu
            columnTitle={column.title}
            onRename={() => onRenameColumn(column)}
            onDelete={() => onDeleteColumn(column)}
          />
        </div>
      </div>

      {/* 화면에 그려진 카드만 정렬 대상으로 등록한다 (숨겨진 카드는 드롭 대상이 아님) */}
      <SortableContext
        items={visibleCards.map((c) => `card-${c.id}`)}
        strategy={verticalListSortingStrategy}
      >
        <div className="column__cards" role="list">
          {visibleCards.map((card) => (
            <SortableCard
              key={card.id}
              card={card}
              done={isDone}
              dragDisabled={filtering}
              onOpen={onOpenCard}
            />
          ))}
        </div>
      </SortableContext>

      {filtering && matched.length === 0 && <p className="column__empty">일치하는 카드 없음</p>}

      {collapsible && (
        <button
          type="button"
          className="column__more"
          aria-expanded={expanded}
          onClick={() => onToggleExpand(column.id)}
        >
          {expanded ? '접기' : `${hiddenCount}개 더 보기`}
        </button>
      )}
    </section>
  );
}
