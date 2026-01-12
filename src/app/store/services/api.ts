import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import Cookies from 'js-cookie';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: `${process.env.NEXT_PUBLIC_API}`,
    credentials: 'include',
    prepareHeaders: (headers) => {
      const token = Cookies.get('token');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),




  tagTypes: ["Users", "searchByCategory", "GetAllAds", 'popularCategories', "getNormalCategories",


    "Inventory", "leads", 'Investment', "userLead", "UserInvestment", "PendingListings", "Listings", "SoldPurchasedOrders", "UserDetail"],
  endpoints: (builder) => ({
    // ----------- LOGIN API ------------
    signin: builder.mutation({
      query: (credentials) => ({
        url: '/auth/signin',
        method: 'POST',
        body: credentials,
      }),
    }),

    // ----------- REGISTER API ------------

    signup: builder.mutation({
      query: (formData) => ({
        url: "auth/signup",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Users"],
    }),

    getAllUsers: builder.query({
      query: () => ({
        url: '/admin/fetchAllUsers',
        method: 'GET',
      }),
      providesTags: ["Users"],
    }),

    toggleUserAccount: builder.mutation({
      query: (userId) => ({
        url: `/admin/toggleUserAccount/${userId}`,
        method: 'GET',
      }),
      invalidatesTags: ["Users"],
    }),
    sendWarningEmail: builder.mutation({
      query: ({ listingId, userId }) => ({
        url: `/admin/warningEmail`,
        method: 'POST',
        body: { listingId, userId },
      }),
    }),
    sendUserWarningEmail: builder.mutation({
      query: ({ recieverEmail, username }) => ({
        url: `/mailer/sendWarningEmail`,
        method: 'POST',
        body: { recieverEmail, username },
      }),
    }),


    // ----------- DELETE USER API ------------
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/admin/deleteUserWithListing/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ["Users"],
    }),
    // ----------- SINGLE USER API ------------
    singleUser: builder.query({
      query: (id) => ({
        url: `user/${id}`,
        method: 'GET',
      }),
      providesTags: ["Users"],
    }),

    forgetPassword: builder.mutation({
      query: ({ email }) => ({
        url: '/auth/forgotPassword',
        method: 'POST',
        body: { email },
      }),
    }),
    resetPassword: builder.mutation({
      // Usage: { password, token }
      query: (formData) => ({
        url: "/auth/resetPassword",
        method: "POST",
        body: formData,
      }),
    }),
    getAllEmployees: builder.query({
      query: () => ({
        url: `get/employee`,
        method: 'GET',
      }),
    }),

    // ----------- LOGOUT API ------------
    logout: builder.mutation({
      query: () => ({
        url: 'user/logout',
        method: 'POST',
      }),

    }),

    // ---------------------------------- Public APIs ---------------------------------//

    getAds: builder.query({
      query: () => ({
        url: '/admin/fetchAllAds',
        method: 'GET'
      }),
      providesTags: ["GetAllAds"],

    }),
    getPopularCategories: builder.query({
      query: () => ({
        url: '/categories/popularCategoriesList',
        method: 'GET'
      }),
      providesTags: ["popularCategories"],

    }),
    getNormalCategories: builder.query({
      query: () => ({
        url: '/categories/categoriesList',
        method: 'GET'
      }),
      providesTags: ["getNormalCategories"],

    }),
    searchByCategory: builder.query({
      query: (category) => ({
        url: `/listings/searchByCategory/${category}`,
        method: 'GET'
      }),
      providesTags: ["searchByCategory"],

    }),


    //  ---------------------------------- Admin APIs ---------------------------------

    // ----------- CATEGORY APIs ------------
    getCategories: builder.query({
      query: ({ page = 1, perPage = 10, search = "" }) => ({
        url: `/categories/categoriesList?page=${page}&perPage=${perPage}&search=${search}`,
        method: 'GET',
      }),
      providesTags: ["getNormalCategories"],
    }),
    createCategory: builder.mutation({
      query: (categoryData) => ({
        url: '/categories/createCategory',
        method: 'POST',
        body: categoryData,
      }),
      invalidatesTags: ["getNormalCategories"],
    }),
    updateCategory: builder.mutation({
      query: (categoryData) => ({
        url: '/categories/updateCategory',
        method: 'PUT',
        body: categoryData,
      }),
      invalidatesTags: ["getNormalCategories"],
    }),


    // -------------Admin Contact Us API-----------

    getContacts: builder.query({
      query: ({ page = 1, limit = 10, q = '' }) => ({
        url: '/contact',
        method: 'GET',
        params: { page, limit, q },
      }),
    }),


    // -------------Admin Manage Orders API-----------

    getAllAdminOrders: builder.query({
      query: ({ page = 1, limit = 10 }) => `/admin/fetchAllInvoice?page=${page}&limit=${limit}`,
    }),
    getStripeBalance: builder.query({
      query: () => ({
        url: `/payments/platform-balance`,
        method: 'GET',
      }),
    }),
    getSingleAdminOrder: builder.query({
      query: (id) => ({
        url: `/payments/fetchInvoice/${id}`,
        method: 'GET',
      }),
    }),

    payoutToSeller: builder.mutation({
      query: (id) => ({
        url: `/payments/payout-to-seller/${id}`,
        method: 'GET',
      }),
    }),
    refundOrder: builder.mutation({
      query: ({ invoiceId, refundReason }) => ({
        url: `/payments/refund-order/${invoiceId}`,
        method: 'POST',
        body: { refundReason },
      }),
    }),


    //  ---------------------------------- Users APIs ---------------------------------

    getAllListings: builder.query({
      query: ({ page = 1, limit = 15 }) => ({
        url: `/listings/fetchAllListings?page=${page}&limit=${limit}`,
        method: 'GET',
      }),
    }),

    deleteListingImage: builder.mutation({
      query: (id) => ({
        url: `/admin/deleteListingImage/${id}`,
        method: 'DELETE',
      }),
    }),
    deleteListing: builder.mutation({
      query: (id) => ({
        url: `/listings/deleteListing/${id}`,
        method: 'DELETE',
      }),
    }),

    getPendingListings: builder.query({
      query: () => ({
        url: `/listings/listingsForApproval`,
        method: 'GET',
      }),
      providesTags: ['PendingListings'],
    }),
    activatePendingListing: builder.mutation({
      query: (id) => ({
        url: `/listings/listingApproval/${id}`,
        method: 'PATCH',
      }),
      invalidatesTags: ['PendingListings', 'Listings'],
    }),
    sendPendingWarningEmail: builder.mutation({
      query: ({ listingId, userId }) => ({
        url: `/admin/warningEmail`,
        method: 'POST',
        body: { listingId, userId },
      }),
    }),

    saveListing: builder.mutation({
      query: (listingId: string) => ({
        url: '/listings/saveListing',
        method: 'POST',
        body: { listingId },
      }),
      invalidatesTags: ['Listings'],
    }),

    getListingDetails: builder.query({
      query: (slug) => ({
        url: `/listings/fetchListingBySlug/${slug}`,
        method: 'GET',

      }),
      providesTags: ['Listings'],
    }),

    fetchSavedListings: builder.query({
      query: () => ({
        url: '/listings/fetchSavedListings',
        method: 'GET',
      }),
      providesTags: ['Listings'],
    }),
    removeListing: builder.mutation({
      query: (listingId: string) => ({
        url: '/listings/removeListing',
        method: 'POST',
        body: { listingId },
      }),
      invalidatesTags: ['Listings'],
    }),

    fetchListingByUserId: builder.query({
      query: (userId) => ({
        url: `/listings/fetchListingByUserId/${userId}`,
        method: 'GET',
      }),
      providesTags: ['Listings'],
    }),

    createListing: builder.mutation({
      query: (formData) => ({
        url: '/listings/createlisting',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Listings'],
    }),
    rewriteContent: builder.mutation({
      query: ({ title, description }) => ({
        url: '/listings/rewriteContent',
        method: 'POST',
        body: { title, description },
      }),
    }),
    detectAiContent: builder.mutation({
      query: ({ title, description, securityLevel }) => ({
        url: '/listings/detectAiContent',
        method: 'POST',
        body: { title, description, securityLevel },
      }),
    }),
    fetchListingById: builder.query({
      query: (id) => ({
        url: `/listings/fetchListing/${id}`,
        method: 'GET',
      }),
      providesTags: ['Listings'],
    }),
    updateListing: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/listings/updateListing/${id}`,
        method: 'PATCH',
        body: formData,
      }),
      invalidatesTags: ['Listings'],
    }),
    getSoldPurchasedOrders: builder.query({
      query: () => ({
        url: '/payments/sold-purchased-orders',
        method: 'GET',
      }),
      providesTags: ['SoldPurchasedOrders'],
    }),

    // Order Purchased APIs
    markOrderReceived: builder.mutation({
      query: (invoiceId) => ({
        url: `/payments/order-status/${invoiceId}`,
        method: 'POST',
      }),
      invalidatesTags: ['SoldPurchasedOrders'],
    }),
    requestRefund: builder.mutation({
      query: ({ invoiceId, refundReason }) => ({
        url: `/payments/buyer-refund-request/${invoiceId}`,
        method: 'POST',
        body: { refundReason },
      }),
      invalidatesTags: ['SoldPurchasedOrders'],
    }),
    cancelOrder: builder.mutation({
      query: ({ invoiceId, refundReason }) => ({
        url: `/payments/buyer-refund-request/${invoiceId}`,
        method: 'POST',
        body: { refundReason },
      }),
      invalidatesTags: ['SoldPurchasedOrders'],
    }),
    addTrackingNumber: builder.mutation({
      query: ({ invoiceId, trackingNumber }) => ({
        url: '/payments/add-tracking-number',
        method: 'POST',
        body: { invoiceId, trackingNumber },
      }),
      invalidatesTags: ['SoldPurchasedOrders'],
    }),

    updateContactInformation: builder.mutation({
      query: (formData) => ({
        url: '/auth/updateContactInformation',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['UserDetail'],
    }),

    updateShippingAddress: builder.mutation({
      query: (formData) => ({
        url: '/auth/updateShippingAddress',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['UserDetail'],
    }),

    updatePassword: builder.mutation({
      query: ({ oldPassword, newPassword }) => ({
        url: '/auth/updatePassword',
        method: 'POST',
        body: { oldPassword, newPassword },
      }),
      invalidatesTags: ['UserDetail'],
    }),

    getUser: builder.query({
      query: () => ({
        url: '/auth/getUser',
        method: 'GET',
      }),
      providesTags: ['UserDetail'],
    }),

    stripeOnboarding: builder.mutation({
      query: (accountType) => ({
        url: `/payments/seller-stripe-onboarding?type=${accountType}`,
        method: 'GET',
      }),
    }),
    stripeUploadDocuments: builder.mutation({
      query: (accountId) => ({
        url: `/payments/upload-documents/${accountId}`,
        method: 'GET',
      }),
    }),
    verifyUser: builder.mutation({
      query: (token) => ({
        url: `/auth/verifyUser/${token}`,
        method: 'GET',
      }),
    }),
    resendVerificationEmail: builder.mutation({
      query: (email) => ({
        url: `/auth/resendVerificationEmail/${email}`,
        method: 'POST',
    
      }),
    }),

    // ----------- SELLER CHAT APIs ------------
    fetchSellerConversations: builder.query({
      query: (userId) => ({
        url: `/listings/fetchListingMessagesByUserId/${userId}`,
        method: 'GET',
      }),
    }),
    fetchSellerConversationMessages: builder.query({
      query: (messageId) => ({
        url: `/chat/getMessagesConversationSeller/${messageId}`,
        method: 'GET',
      }),
    }),
    fetchBuyerConversationMessages: builder.query({
      query: (messageId) => ({
        url: `/chat/getMessagesConversationBuyer/${messageId}`,
        method: 'GET',
      }),
    }),
    sendSellerMessage: builder.mutation({
      query: ({ listingId, parentId, message, receiverId }) => ({
        url: '/chat/sellerBuyerConversation',
        method: 'POST',
        body: { listingId, parentId, message, receiverId },
      }),
    }),
    sendBuyerMessage: builder.mutation({
      query: ({ listingId, parentId, message, receiverId }) => ({
        url: '/chat/buyerSellerConversation',
        method: 'POST',
        body: { listingId, parentId, message, receiverId },
      }),
    }),
    getSellerFirstMessages: builder.query({
      query: (listingId) => ({
        url: `/chat/sellerFirstMessages/${listingId}`,
        method: 'GET',
      }),
    }),
    sendInitialMessage: builder.mutation({
      query: (formData) => ({
        url: '/chat/initial-message',
        method: 'POST',
        body: formData,
        formData: true,
      }),
    }),

        sendBuyNowRequest: builder.mutation({
      query: (buyNowData) => ({
        url: '/payments/buyer-buy-now',
        method: 'POST',
        body: buyNowData,
      }),
      invalidatesTags: ['Listings'],
    }),


  }),
});



export const {
  useSigninMutation,
  useSignupMutation,
  useGetAllUsersQuery,
  useForgetPasswordMutation,
  useResetPasswordMutation,

  useLogoutMutation,
  useDeleteUserMutation,
  useSingleUserQuery,
  useGetAdsQuery,
  useGetPopularCategoriesQuery,
  useGetNormalCategoriesQuery,
  useSearchByCategoryQuery,
  useLazySearchByCategoryQuery,
  useSendUserWarningEmailMutation,
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useToggleUserAccountMutation,
  useSendWarningEmailMutation,
  useGetContactsQuery,
  useGetAllAdminOrdersQuery,
  useGetStripeBalanceQuery,
  useGetSingleAdminOrderQuery,
  usePayoutToSellerMutation,
  useRefundOrderMutation,
  useGetAllListingsQuery,
  useDeleteListingImageMutation,
  useDeleteListingMutation,
  useGetPendingListingsQuery,
  useActivatePendingListingMutation,
  useSendPendingWarningEmailMutation,
  useGetListingDetailsQuery,
  useSaveListingMutation,
  useFetchSavedListingsQuery,
  useRemoveListingMutation,
  useFetchListingByUserIdQuery,
  useCreateListingMutation,
  useRewriteContentMutation,
  useDetectAiContentMutation,
  useFetchListingByIdQuery,
  useUpdateListingMutation,
  useGetSoldPurchasedOrdersQuery,
  useMarkOrderReceivedMutation,
  useRequestRefundMutation,
  useCancelOrderMutation,
  useAddTrackingNumberMutation,
  useUpdateContactInformationMutation,
  useUpdateShippingAddressMutation,
  useUpdatePasswordMutation,
  useGetUserQuery,
  useStripeOnboardingMutation,
  useStripeUploadDocumentsMutation,
  useVerifyUserMutation,
  useResendVerificationEmailMutation,
  useFetchSellerConversationsQuery,
  useFetchSellerConversationMessagesQuery,
  useFetchBuyerConversationMessagesQuery,
  useSendSellerMessageMutation,
  useSendBuyerMessageMutation,
  useGetSellerFirstMessagesQuery,
  useSendInitialMessageMutation,
useSendBuyNowRequestMutation,

} = api;
