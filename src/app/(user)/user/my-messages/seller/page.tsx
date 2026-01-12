"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useSelector } from 'react-redux';
import { useFetchSellerConversationsQuery, useFetchSellerConversationMessagesQuery, useSendSellerMessageMutation } from '@/app/store/services/api';
import ConversationList from "../components/ConversationList";
import ChatWindow from "../components/ChatWindow";
import MessageInput from "../components/MessageInput";
import { FaArrowRightLong } from "react-icons/fa6";
import Drawer from '@mui/material/Drawer';
import { GiHamburgerMenu } from "react-icons/gi";
import { Spinner } from "../../my-orders/UserOrders";



export default function SellerMessagesPage() {
  const router = useRouter();
  const user = useSelector((state: any) => state.user.user);
  const [selectedId, setSelectedId] = useState<string>("");
  const [input, setInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [roleSwitching, setRoleSwitching] = useState(false);

  // Fetch seller conversations
  const { data, isLoading, isError } = useFetchSellerConversationsQuery(user?.id, {
    skip: !user?.id
  });
  const sellerConversations = data?.seller || [];

  // Restore selected chat/user on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedId = localStorage.getItem("selected_seller_chat_id");
      if (savedId) setSelectedId(savedId);
    }
  }, []);

  // Save to localStorage when selectedId changes
  useEffect(() => {
    if (selectedId) {
      localStorage.setItem("selected_seller_chat_id", selectedId);
    }
  }, [selectedId]);

  // Remove IDs when toggling to buyer
  const handleToggleBuyer = () => {
    setRoleSwitching(true);
    setTimeout(() => {
      localStorage.removeItem("selected_buyer_chat_id");
      localStorage.removeItem("selected_seller_chat_id");
      router.push('/user/my-messages/buyer');
    }, 2000);
  };

  // Find selected conversation root
  const selectedConversation = sellerConversations.find((c: any) => String(c.id) === String(selectedId)) || null;

  // Fetch messages for selected conversation
  const { data: messagesData, isLoading: isMessagesLoading, isFetching: isMessagesFetching, isError: isMessagesError, refetch } = useFetchSellerConversationMessagesQuery(selectedId, { skip: !selectedId, pollingInterval: 3000 });
  const messages = messagesData?.data || [];

  // Refetch messages when a new conversation is selected
  useEffect(() => {
    if (selectedId) {
      refetch();
    }
  }, [selectedId, refetch]);
  // Send message mutation
  const [sendMessage, { isLoading: isSending }] = useSendSellerMessageMutation();

  // Map API data to ConversationList shape
  const conversationList = sellerConversations.filter((c: any) => c.parent === 0).map((c: any) => ({
    id: String(c.id),
    name: c.listing?.title || c.message || 'Conversation',
    avatar: c.listing?.featuredImage || '/images/logo.png',
    messages: [], // Not used in sidebar preview for now
    lastMessage: c.message,
    offerPrice: c.offerPrice,
    createdAt: c.createdAt,
  }));


  // Find the root message (parent: 0) to determine user role
  const rootMsg = messages.find((msg: any) => msg.parent === 0) || messages[0];
  const isCurrentUserSeller = rootMsg?.senderUser?.id === user?.id;
  const isCurrentUserBuyer = rootMsg?.recieverUser?.id === user?.id;

  // Map API messages to ChatWindow shape with senderName
  let chatMessages: any[] = [];
  if (messages.length > 0) {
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
      let senderName = '';
      if (from === 'me') {
        senderName = user?.fullname || user?.username || 'Me';
      } else {
        if (user?.id === senderUser?.id) {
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

  // Find receiverId for sending message
  let receiverId = null;
  if (messages.length > 0) {
    // Always use the root message (parent: 0) to determine receiver
    const rootMsg = messages.find((msg: any) => msg.parent === 0) || messages[0];
    if (user?.id === rootMsg.senderUser?.id) {
      receiverId = rootMsg.recieverUser?.id;
    } else {
      receiverId = rootMsg.senderUser?.id;
    }
  } else if (selectedConversation) {
    // Fallback: try to get from conversation root
    if (user?.id === selectedConversation.senderUser?.id) {
      receiverId = selectedConversation.recieverUser?.id;
    } else {
      receiverId = selectedConversation.senderUser?.id;
    }
  }
  // Handle send message
  const handleSend = async () => {
    console.log('handleSend called', { input, selectedId, receiverId });
    if (!input.trim() || !selectedId || !receiverId) {
      console.log('Missing required field', { input, selectedId, receiverId });
      return;
    }
    const listingId = selectedConversation?.listing?.id;
    console.log('Sending message with payload:', { listingId, parentId: Number(selectedId), message: input, receiverId });
    await sendMessage({ listingId, parentId: Number(selectedId), message: input, receiverId });
    setInput("");
    refetch();
  };

  return (
    <>
      {(isLoading || !user || roleSwitching || (isMessagesLoading && !isMessagesFetching)) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
          <Spinner />
        </div>
      )}
      <div className="flex flex-col h-[calc(100vh-64px)] bg-gray-950">
        {/* Toggle */}
        <div className="py-2 px-[1%] md:flex justify-between items-center border-b border-gray-800">
          <div>
            <h1 className="text-sm lg:text-xl font-bold text-white">Messages</h1>
          </div>
          <div className='flex items-center justify-between gap-2'>
            <p className='text-sm font-bold flex items-center gap-2'>Choose Messages to View  <FaArrowRightLong className='text-yellow-500' /></p>
            <div className="inline-flex shadow overflow-hidden text-black">
              <button
                className="px-4 py-2  font-semibold uppercase transition text-sm bg-gray-800 text-white"
                onClick={handleToggleBuyer}
              >
                Buyer
              </button>
              <button
                className="px-4 py-2  font-semibold uppercase transition text-sm bg-bright-green text-black"
                disabled
              >
                Seller
              </button>
            </div>
          </div>
        </div>
        <div className="flex flex-1 h-full w-full overflow-hidden">
          {/* Sidebar */}
          {/* MUI Drawer for mobile */}
          <Drawer
            anchor="left"
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{
              '& .MuiDrawer-paper': { width: '22rem', boxSizing: 'border-box', background: '#18181b' },
            }}
          >
            <ConversationList
              conversations={conversationList}
              selectedId={selectedId}
              onSelect={(id) => { setSelectedId(id); setSidebarOpen(false); }}
              role="seller"
              onClose={() => setSidebarOpen(false)}
            />
          </Drawer>
          {/* Static sidebar for desktop */}
          <div className="hidden sm:block w-72">
            <ConversationList
              conversations={conversationList}
              selectedId={selectedId}
              onSelect={(id) => { setSelectedId(id); setSidebarOpen(false); }}
              role="seller"
            />
          </div>
          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col h-full min-h-0">
            <div className="sm:hidden flex items-center justify-between p-2 bg-gray-900 border-b border-gray-800 sticky top-0 z-30">
              <button className="text-white text-lg font-bold" onClick={() => setSidebarOpen(true)}><GiHamburgerMenu /> </button>
              <span className="text-white font-semibold text-base">Seller Chat</span>
              <div style={{ width: 32 }} />
            </div>
            {selectedId ? (
              isMessagesLoading ? (
                <div className="flex-1 flex items-center justify-center"><Spinner /></div>
              ) : isMessagesError ? (
                <div className="text-red-500 p-4">Failed to load messages.</div>
              ) : (
                <ChatWindow conversation={{
                  ...selectedConversation,
                  name: selectedConversation?.listing?.title || selectedConversation?.message || 'Conversation',
                  avatar: selectedConversation?.listing?.featuredImage || '/images/logo.png',
                  description: selectedConversation?.listing?.description || '',
                  messages: chatMessages,
                }} role="seller" />
              )
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400 text-lg font-semibold">
                Select a conversation to start communication.
              </div>
            )}
            {selectedId && (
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
    </>
  );
}