import type { Card } from '../types/board';
import { isOverdue } from './date';

export interface CardFilter {
  query: string;
  overdueOnly: boolean;
}

export const EMPTY_FILTER: CardFilter = { query: '', overdueOnly: false };

export const isFiltering = (filter: CardFilter) => filter.query.trim() !== '' || filter.overdueOnly;

/** 검색어는 제목과 설명에서 대소문자 구분 없이 찾는다. 완료 컬럼의 카드는 '지남'으로 보지 않는다. */
export function matchesFilter(card: Card, done: boolean, filter: CardFilter): boolean {
  if (filter.overdueOnly && (done || card.dueDate === null || !isOverdue(card.dueDate))) return false;
  const query = filter.query.trim().toLowerCase();
  if (!query) return true;
  return [card.title, card.description ?? ''].some((text) => text.toLowerCase().includes(query));
}
