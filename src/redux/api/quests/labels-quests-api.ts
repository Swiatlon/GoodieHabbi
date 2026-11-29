import { IQuestLabel, IPostQuestLabelRequest, IPutQuestLabelRequest, IDeleteQuestLabelRequest } from '@/contract/quests/labels/labels-quests';
import Api from '@/redux/config/api';

export const questLabelSlice = Api.injectEndpoints({
  endpoints: builder => ({
    getQuestLabels: builder.query<IQuestLabel[], void>({
      query: () => ({
        method: 'GET',
        url: '/quest-labels',
      }),
      providesTags: ['questLabelsGet'],
    }),

    createQuestLabel: builder.mutation<number, IPostQuestLabelRequest>({
      query: newLabel => ({
        url: '/quest-labels',
        method: 'POST',
        body: newLabel,
      }),
      invalidatesTags: ['questLabelsGet'],
    }),

    updateQuestLabel: builder.mutation<void, IPutQuestLabelRequest>({
      query: ({ id, ...label }) => ({
        url: `/quest-labels/${id}`,
        method: 'PUT',
        body: label,
      }),
      invalidatesTags: ['questLabelsGet'],
    }),

    deleteQuestLabel: builder.mutation<void, IDeleteQuestLabelRequest>({
      query: ({ id }) => ({
        url: `/quest-labels/${id}`,
        method: 'DELETE',
      }),
      // Offline, a refetch would fail too, and its "failed to load" message would replace the delete error.
      invalidatesTags: (_result, error) => (error?.status === 'FETCH_ERROR' ? [] : ['questLabelsGet']),
    }),
  }),
});

export const {
  useCreateQuestLabelMutation,
  useDeleteQuestLabelMutation,
  useGetQuestLabelsQuery,
  useLazyGetQuestLabelsQuery,
  useUpdateQuestLabelMutation,
} = questLabelSlice;
