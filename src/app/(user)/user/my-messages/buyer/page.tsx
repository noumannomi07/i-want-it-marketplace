"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import ChatWindow from "../components/ChatWindow";
import MessageInput from "../components/MessageInput";
import { FaArrowRightLong } from "react-icons/fa6";
import Drawer from '@mui/material/Drawer';
import { GiHamburgerMenu } from "react-icons/gi";
import { Accordion, AccordionHeader, AccordionBody } from "@material-tailwind/react";
import {
  useFetchSellerConversationsQuery,
  useGetSellerFirstMessagesQuery,
  useFetchBuyerConversationMessagesQuery,
  useSendBuyerMessageMutation,
  useSendBuyNowRequestMutation,
  useGetUserQuery,
} from "@/app/store/services/api";
import { useSelector } from 'react-redux';
import { Spinner } from "../../my-orders/UserOrders";
import BuyNowPopup from "../components/BuyNowPopup";
import Button from "@/app/components/Button";
import { toast } from "react-toastify";



export default function BuyerMessagesPage() {
  const router = useRouter();
  const user = useSelector((state: any) => state.user.user);
  const userId = user?.id;
  const [selectedId, setSelectedId] = useState<string>("");
  const [input, setInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isPending, setIsPending] = useState(true);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [buyersCache, setBuyersCache] = useState<Record<string, any[]>>({});
  const [selectedBuyer, setSelectedBuyer] = useState<any>(null);
  const [roleSwitching, setRoleSwitching] = useState(false);

  // Buy Now functionality
  const [showBuyNowModal, setShowBuyNowModal] = useState(false);
  const [selectedListingForBuyNow, setSelectedListingForBuyNow] = useState<any>(null);
  const [sendBuyNowRequest] = useSendBuyNowRequestMutation();
  
  // Fetch user data to check address completeness
  const { data: userData } = useGetUserQuery('');

  // Fetch all listings with messages for this user
  const { data: messageListing, isLoading: isListingsLoading } = useFetchSellerConversationsQuery(userId, { skip: !userId, refetchOnMountOrArgChange: true, refetchOnFocus: true });



  // Fetch buyers for the open listing
  const { data: buyersData, isLoading: isBuyersLoading } = useGetSellerFirstMessagesQuery(openAccordion!, { skip: !openAccordion, refetchOnMountOrArgChange: true, refetchOnFocus: true });
  // Debug: Log buyers for open listing
  // useEffect(() => {
  //   if (buyersData) {
  //     console.log('buyersData:', buyersData);
  //   }
  // }, [buyersData]);

  // Fetch conversation messages for selected buyer
  const { data: conversationData, refetch, isLoading: isConversationLoading, isFetching: isConversationFetching } = useFetchBuyerConversationMessagesQuery(selectedId ?? '', { skip: !selectedId, refetchOnMountOrArgChange: true, refetchOnFocus: true, pollingInterval: 3000 });

  // Match seller-side logic for conversation object
  let chatMessages: any[] = [];
  if (Array.isArray(conversationData?.data)) {
    const messages = conversationData.data;
    const rootMsg = messages.find((msg: any) => msg.parent === 0) || messages[0];
    const isCurrentUserSeller = rootMsg?.senderUser?.id === userId;
    const isCurrentUserBuyer = rootMsg?.recieverUser?.id === userId;
    // Get sender/receiver info from first message
    const senderUser = rootMsg?.senderUser;
    const receiverUser = rootMsg?.recieverUser;
    chatMessages = messages.map((msg: any) => {
      let from: 'me' | 'them';
      if (isCurrentUserSeller && msg.isSeller) {
        from = 'me';
      } else if (isCurrentUserBuyer && msg.isBuyer) {
        from = 'me';
      } else {
        from = 'them';
      }
      // Name logic: if 'me', use current user; if 'them', use the other user from rootMsg
      let senderName = '';
      if (from === 'me') {
        senderName = user?.fullname || user?.username || 'Me';
      } else {
        // If current user is sender, 'them' is receiver, else vice versa
        if (userId === senderUser?.id) {
          senderName = receiverUser?.fullname || receiverUser?.username || 'User';
        } else {
          senderName = senderUser?.fullname || senderUser?.username || 'User';
        }
      }
      return {
        from,
        text: msg.message,
        time: new Date(msg.createdAt).toLocaleString(),
        __raw: msg,
        senderName,
      };
    });
  }

  const conversation = selectedBuyer && conversationData ? {
    ...selectedBuyer,
    name: conversationData?.data[0].listing?.title || 'Conversation',
    avatar: conversationData?.data[0].listing?.featuredImage || '/images/logo.png',
    description: conversationData?.data[0]?.listing?.title || '',
    messages: chatMessages,
  } : null;

  useEffect(() => {
    if (!isListingsLoading) {
      setIsPending(false);
    }
  }, [isListingsLoading, userId]);

  // Restore selected chat/user and openAccordion robustly
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedId = localStorage.getItem("selected_buyer_chat_id");
      const savedListingId = localStorage.getItem("selected_buyer_listing_id");
      if (savedId) setSelectedId(savedId);
      if (savedListingId) setOpenAccordion(savedListingId);
    }
  }, []);

  // When buyersData is loaded, set buyersCache and restore selectedBuyer if needed
  useEffect(() => {
    if (openAccordion && buyersData && buyersData.data) {
      setBuyersCache((prev: any) => ({ ...prev, [openAccordion]: buyersData.data }));
      // If we have a selectedId, restore selectedBuyer
      if (selectedId) {
        const foundBuyer = buyersData.data.find((b: any) => String(b.id) === String(selectedId));
        if (foundBuyer) {
          setSelectedBuyer(foundBuyer);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buyersData, openAccordion]);

  // Save to localStorage when selectedId changes
  useEffect(() => {
    if (selectedId) {
      localStorage.setItem("selected_buyer_chat_id", selectedId);
    }
  }, [selectedId]);

  // Remove IDs when toggling to seller
  const handleToggleSeller = () => {
    setRoleSwitching(true);
    setTimeout(() => {
      localStorage.removeItem("selected_buyer_chat_id");
      localStorage.removeItem("selected_seller_chat_id");
      router.push('/user/my-messages/seller');
    }, 2000);
  };

  // Accordion toggle
  const handleAccordionToggle = (listingId: string) => {
    // Only change if a different listing is clicked
    if (openAccordion !== listingId) {
      setOpenAccordion(listingId);
      localStorage.setItem("selected_buyer_listing_id", listingId);
    }
    // Do not close if the same listing is clicked
  };

  // Handle buyer click
  const handleBuyerClick = (buyer: any, listingId: string) => {
    setSelectedId(buyer.id);
    setSelectedBuyer(buyer);
    setSidebarOpen(false);
    localStorage.setItem("selected_buyer_chat_id", buyer.id);
    
  };

  // Group listings for accordion
  const groupedListings = (messageListing?.buyer || []).map((listing: any) => ({
    listing,
    buyers: buyersCache[listing.listingId] || [],
  }));


  // Send message mutation
  const [sendBuyerMessage, { isLoading: isSending }] = useSendBuyerMessageMutation();

  // Find receiverId for sending message (match seller-side logic)
  let receiverId = null;
  let listingId = null;
  if (Array.isArray(conversationData?.data) && selectedBuyer) {
    const messages = conversationData.data;
    const rootMsg = messages.find((msg: any) => msg.parent === 0) || messages[0];
    listingId = conversationData?.data[0]?.listing?.id;
    if (userId === rootMsg?.senderUser?.id) {
      receiverId = rootMsg?.recieverUser?.id;
    } else {
      receiverId = rootMsg?.senderUser?.id;
    }
  }

  // Handle send message
  const handleSend = async () => {

    if (!input.trim() || !selectedId || !receiverId || !listingId) {
      return;
    }
    await sendBuyerMessage({ listingId, parentId: Number(selectedId), message: input, receiverId });
    setInput("");
    refetch();
  };

  // Check if user has complete address
  const hasCompleteAddress = () => {
    if (!userData?.data) return false;
    const user = userData.data;
    return !!(user.phone && user.streetAddress && user.city && user.state && user.zipCode);
  };

  // Handle Buy Now
  const handleBuyNow = (listing: any) => {
   
    if (!hasCompleteAddress()) {
      toast.warning("Please complete your profile address information first. You can update it in Settings.");
      return;
    }
    
    setSelectedListingForBuyNow(listing);
    setShowBuyNowModal(true);
  };

  const handleCloseBuyNowModal = () => {
    setShowBuyNowModal(false);
    setSelectedListingForBuyNow(null);
  };

  // Remove userId localStorage loading code
  if (!userId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
        <Spinner />
      </div>
    );
  }

  return (
    <>
      {(isPending || roleSwitching || (isConversationLoading && !isConversationFetching)) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
          <Spinner />
        </div>
      )}
      <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-950">
        {/* Toggle */}
        <div className="py-2 px-[1%] md:flex justify-between items-center border-b border-gray-800">
          <div>
            <h1 className="text-lg lg:text-xl font-bold text-white">Messages</h1>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='text-sm font-bold flex items-center gap-2'>Choose Messages to View  <FaArrowRightLong className='text-yellow-500' /></p>
            <div className="inline-flex shadow overflow-hidden text-black">
              <button
                className="px-4 py-2  font-semibold uppercase transition text-sm bg-bright-green text-black"
                disabled
              >
                Buyer
              </button>
              <button
                className="px-4 py-2  font-semibold uppercase transition text-sm bg-gray-800 text-white"
                onClick={handleToggleSeller}
              >
                Seller
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-1 h-full w-full overflow-hidden">
          {/* Sidebar with Accordion */}
          {/* Drawer (mobile) */}
          <Drawer
            anchor="left"
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': { width: '22rem', boxSizing: 'border-box', background: '#18181b' },
            }}
          >
            <div className="p-2">
              {/* {groupedListings.map(({ listing }: any) => (
                <Accordion
                  key={listing.listingId}
                  open={openAccordion === String(listing.listingId)}
                  className={`mb-2 border border-gray-800 rounded-lg ${openAccordion === String(listing.listingId) ? 'bg-bright-green text-black' : 'bg-gray-900 text-white'}`}
                  placeholder={undefined}
                  {...({} as any)}
                >
                  <AccordionHeader
                    onClick={() => handleAccordionToggle(String(listing.listingId))}
                    className={`py-3 leading-tight border-b-gray-800 flex items-center px-2 justify-between cursor-pointer ${openAccordion === String(listing.listingId) ? 'bg-bright-green text-black' : 'text-white bg-gray-900'}`}
                    placeholder={undefined}
                    {...({} as any)}
                  >
                    <div className="flex items-center gap-2">
                      {listing?.featuredImage && (
                        <img src={listing.featuredImage} alt="" className="h-[35px] min-w-[55px] max-w-[45px] rounded object-cover border border-gray-800" />
                      )}
                      <span className="text-white text-[12px] font-[400] line-clamp-2 text-ellipsis">{listing?.title || 'Unknown Listing'}</span>
                    </div>
                  </AccordionHeader>
                  <AccordionBody className="py-1 bg-gray-950 border-t border-gray-800">
                    {openAccordion === String(listing.listingId) && (
                      isBuyersLoading ? (
                        <div className="text-white text-xs text-center py-2">Loading...</div>
                      ) : buyersData ? (
                        buyersData.data.length > 0 ? (
                          buyersData.data.map((buyer: any) => (
                            <div
                              key={buyer.id}
                              className={`cursor-pointer border mx-2 border-gray-800 rounded-md flex justify-between p-1 mb-1 items-center space-x-2 ${selectedId === buyer.id ? 'bg-bright-green text-black' : ''}`}
                              onClick={() => handleBuyerClick(buyer)}
                            >
                              <span className={`font-semibold text-xs ${selectedId === buyer.id ? 'text-black' : 'text-white'}`}>{buyer.senderFullName}</span>
                              <span className={`ml-auto text-[0.7rem] font-semibold capitalize px-1 rounded shadow-md ${selectedId === buyer.id ? 'bg-black text-bright-green' : 'bg-bright-green text-black'}`}>${buyer.offerPrice}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-white text-xs py-2">No buyers found for this listing.</div>
                        )
                      ) : null
                    )}
                  </AccordionBody>
                </Accordion>
              ))} */}
               {groupedListings.map(({ listing }: { listing: any }) => (
              <Accordion
                key={listing.listingId}
                open={openAccordion === String(listing.listingId)}
                className="mb-2 rounded-lg bg-gray-900 border border-gray-800"
                {...({} as any)}

              >
                <AccordionHeader
                  onClick={() => handleAccordionToggle(String(listing.listingId))}
                  className={`py-1 leading-tight rounded-md border-b-gray-800 flex items-center px-2 justify-between cursor-pointer ${openAccordion === String(listing.listingId) ? 'bg-bright-green text-black' : 'text-black bg-white'}`}
                  {...({} as any)}
                >
                  <div className="flex items-center gap-2">
                    {listing?.featuredImage && (
                      <img src={listing.featuredImage} alt="" className="h-[45px] min-w-[45px] max-w-[45px] rounded object-cover border border-bright-green" />
                    )}
                    <span className={`text-[14px] font-[400] line-clamp-2 text-ellipsis ${openAccordion === String(listing.listingId) ? 'bg-bright-green text-black' : 'text-black'}`}>{listing?.title || 'Unknown Listing'}</span>
                  </div>
                </AccordionHeader>
                <AccordionBody className="py-1 bg-gray-950">
                  {openAccordion === String(listing.listingId) && (
                    isBuyersLoading ? (
                      <div className="text-white text-center text-xs py-2">Loading...</div>
                    ) : buyersData ? (
                      buyersData.data.map((buyer: any) => (
                        <div
                          key={buyer.id}
                          className={`cursor-pointer border mx-2 border-gray-800 rounded-md flex justify-between p-1 mb-1 items-center space-x-2 ${String(selectedId) === String(buyer.id) ? 'bg-bright-green text-black' : 'bg-white text-black'}`}
                          onClick={() => handleBuyerClick(buyer, listing.listingId)}
                        >
                          <span className={`font-semibold text-xs ${selectedId === buyer.id ? 'text-black' : 'text-black'}`}>{buyer.senderFullName}</span>
                          <span className={`ml-auto text-[0.7rem] font-semibold capitalize px-1 rounded shadow-md ${selectedId === buyer.id ? 'bg-white text-black' : 'bg-bright-green text-black'}`}>${buyer.offerPrice}</span>
                          {/* <span className="ml-2 text-xs text-gray-400">{buyer.message}</span> */}
                        </div>
                      ))
                    ) : (
                      <div className="text-white text-xs py-2">No buyers found for this listing.</div>
                    )
                  )}
                </AccordionBody>
              </Accordion>
            ))}
            </div>
          </Drawer>
          {/* Static sidebar for desktop */}
          {/* <div className="hidden sm:block w-72 p-2 overflow-y-auto border scrollbar-thin scrollbar-thumb-gray-500 scrollbar-track-gray-300"> */}
          <div className="w-full hidden md:block rounded-lg sm:w-72 bg-gray-900 border-r border-gray-800 px-2 py-2 flex-shrink-0 overflow-y-auto h-full">
            {groupedListings.map(({ listing }: { listing: any }) => (
              <Accordion
                key={listing.listingId}
                open={openAccordion === String(listing.listingId)}
                className="mb-2 rounded-lg bg-gray-900 border border-gray-800"
                {...({} as any)}

              >
                <AccordionHeader
                  onClick={() => handleAccordionToggle(String(listing.listingId))}
                  className={`py-1 leading-tight rounded-md border-b-gray-800 flex items-center px-2 justify-between cursor-pointer ${openAccordion === String(listing.listingId) ? 'bg-bright-green text-black' : 'text-black bg-white'}`}
                  {...({} as any)}
                >
                  <div className="flex items-center gap-2">
                    {listing?.featuredImage && (
                      <img src={listing.featuredImage} alt="" className="h-[45px] min-w-[45px] max-w-[45px] rounded object-cover border border-bright-green" />
                    )}
                    <span className={`text-[14px] font-[400] line-clamp-2 text-ellipsis ${openAccordion === String(listing.listingId) ? 'bg-bright-green text-black' : 'text-black'}`}>{listing?.title || 'Unknown Listing'}</span>
                  </div>
                </AccordionHeader>
                <AccordionBody className="py-1 bg-gray-950">
                  {openAccordion === String(listing.listingId) && (
                    isBuyersLoading ? (
                      <div className="text-white text-center text-xs py-2">Loading...</div>
                    ) : buyersData ? (
                      buyersData.data.map((buyer: any) => (
                        <div
                          key={buyer.id}
                          className={`cursor-pointer border mx-2 border-gray-800 rounded-md flex justify-between p-1 mb-1 items-center space-x-2 ${String(selectedId) === String(buyer.id) ? 'bg-bright-green text-black' : 'bg-white text-black'}`}
                          onClick={() => handleBuyerClick(buyer, listing.listingId)}
                        >
                          <span className={`font-semibold text-xs ${selectedId === buyer.id ? 'text-black' : 'text-black'}`}>{buyer.senderFullName}</span>
                          <span className={`ml-auto text-[0.7rem] font-semibold capitalize px-1 rounded shadow-md ${selectedId === buyer.id ? 'bg-white text-black' : 'bg-bright-green text-black'}`}>${buyer.offerPrice}</span>
                          {/* <span className="ml-2 text-xs text-gray-400">{buyer.message}</span> */}
                        </div>
                      ))
                    ) : (
                      <div className="text-white text-xs py-2">No buyers found for this listing.</div>
                    )
                  )}
                </AccordionBody>
              </Accordion>
            ))}
          </div>
          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col h-full min-h-0">
            <div className="sm:hidden flex items-center justify-between p-2 bg-gray-900 border-b border-gray-800 sticky top-0 z-30">
              <button className="text-white text-lg font-bold" onClick={() => setSidebarOpen(true)}> <GiHamburgerMenu />  </button>
              <span className="text-white font-semibold text-base">Buyer Chat</span>
              <div style={{ width: 32 }} />
            </div>
            {/* Conversation Header with Buy Now Button */}
            {conversation && (
              <div className="bg-black border-b border-gray-800 p-3">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between text-white">
                  <div className="flex items-center gap-3">
                    <img 
                      src={conversation.avatar} 
                      alt={conversation.name} 
                      className="w-10 h-10 rounded-md object-cover border border-gray-700" 
                    />
                    <div>
                      <div className="font-semibold text-lg">{conversation.name}</div>
                      <div className="text-gray-400 text-sm">
                        Offer Price: ${selectedBuyer?.offerPrice || '0.00'}
                      </div>
                    </div>
                  </div>
                  
                                     {/* Buy Now Button */}
                   <div className="flex gap-2">
                   {conversationData && conversationData?.data[0]?.invoice == null &&
                   (
 <Button
                       text={hasCompleteAddress() ? "Buy Now" : "Complete Address First"}
                       variant={hasCompleteAddress() ? "success" : "warning"}
                       onClick={() => handleBuyNow(selectedBuyer)}
                       className="px-6 py-2"
                     />
                   )
                   }
                    
                      {conversationData && conversationData?.data[0]?.invoice !== null && (
              <div className="bg-green-900/20 border border-green-500 rounded-lg p-3 mx-3 my-2">
                <p className="text-green-400 text-sm text-center">
                  Your Buy Now request has been sent to the seller. 
                  They will create your invoice and send it to your email.
                </p>
              </div>
            )}
                                      </div>
                 </div>
                 
                 {/* Address Completion Reminder */}
                 {!hasCompleteAddress() && (
                   <div className="mt-2 text-center">
                     <p className="text-yellow-400 text-xs">
                       ⚠️ Complete your address in{" "}
                       <button 
                         onClick={() => router.push('/user/settings')}
                         className="text-bright-green underline hover:text-white"
                       >
                         Settings
                       </button>{" "}
                       to use Buy Now
                     </p>
                   </div>
                 )}
               </div>
             )}

            {/* Buy Now Status Alert */}
           
            
            <ChatWindow conversation={conversation} role="buyer" />
            {conversation && (
              <div className="sticky bottom-0 z-20 bg-gray-950 w-full">
                <MessageInput
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onSend={handleSend}
                  isSending={isSending}
                />
              </div>
            )}
          </div>
        </div>
      </div>

             {/* Buy Now Popup */}
       <BuyNowPopup
         isOpen={showBuyNowModal}
         onClose={handleCloseBuyNowModal}
         listingId={conversationData?.data[0]?.listing?.id || null}
         messageId={selectedListingForBuyNow?.id || null}
         listingTitle={conversationData?.data[0]?.listing?.title || 'Item'}
         offerPrice={selectedListingForBuyNow?.offerPrice || '0.00'}
       />
    </>
  );
}