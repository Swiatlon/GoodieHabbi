import Api from '@/redux/config/api';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const sent: { method: string; body: string }[] = [];
let isOffline = false;

// `fetchBaseQuery` captures `fetch` when it is created, so the mock has to exist before the store is loaded.
global.fetch = jest.fn(async (input: Request) => {
  sent.push({ method: input.method, body: await input.clone().text() });

  if (isOffline) throw new TypeError('Network request failed');

  return new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } });
}) as unknown as typeof fetch;

/* eslint-disable @typescript-eslint/no-require-imports */
const { store } = require('@/redux/config/store') as typeof import('@/redux/config/store');
const { questLabelSlice } = require('./labels-quests-api') as typeof import('./labels-quests-api');
/* eslint-enable @typescript-eslint/no-require-imports */

const { getQuestLabels, deleteQuestLabel, updateQuestLabel } = questLabelSlice.endpoints;
const settle = async () => new Promise(resolve => setTimeout(resolve, 50));
const methods = () => sent.map(request => request.method);

// Loads the list the way an open tags screen does, so that invalidating it has something to refetch.
const openTagList = async () => {
  await store.dispatch(getQuestLabels.initiate());
  sent.length = 0;
};

describe('quest labels API', () => {
  beforeEach(() => {
    isOffline = false;
    sent.length = 0;
  });

  afterEach(() => {
    store.dispatch(Api.util.resetApiState());
  });

  it('updates a tag with PUT and keeps the id out of the body', async () => {
    await store.dispatch(updateQuestLabel.initiate({ id: 3, value: 'Home', backgroundColor: '#000000' }));

    expect(methods()).toEqual(['PUT']);
    expect(JSON.parse(sent[0].body)).toEqual({ value: 'Home', backgroundColor: '#000000' });
  });

  it('reloads the list after a delete', async () => {
    await openTagList();

    await store.dispatch(deleteQuestLabel.initiate({ id: 3 })).unwrap();
    await settle();

    expect(methods()).toEqual(['DELETE', 'GET']);
  });

  it('reports a delete made offline as failed and does not try to reload', async () => {
    await openTagList();
    isOffline = true;

    await expect(store.dispatch(deleteQuestLabel.initiate({ id: 3 })).unwrap()).rejects.toMatchObject({ status: 'FETCH_ERROR' });
    await settle();

    expect(methods()).toEqual(['DELETE']);
  });
});
