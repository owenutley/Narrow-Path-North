export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

const isRecord = (val: unknown): val is Record<string, unknown> => {
  return typeof val === 'object' && val !== null;
};

export const isInitResponse = (data: unknown): data is InitResponse => {
  return (
    isRecord(data) &&
    data.type === 'init' &&
    typeof data.postId === 'string' &&
    typeof data.count === 'number' &&
    typeof data.username === 'string'
  );
};

export const isIncrementResponse = (data: unknown): data is IncrementResponse => {
  return (
    isRecord(data) &&
    data.type === 'increment' &&
    typeof data.postId === 'string' &&
    typeof data.count === 'number'
  );
};

export const isDecrementResponse = (data: unknown): data is DecrementResponse => {
  return (
    isRecord(data) &&
    data.type === 'decrement' &&
    typeof data.postId === 'string' &&
    typeof data.count === 'number'
  );
};

