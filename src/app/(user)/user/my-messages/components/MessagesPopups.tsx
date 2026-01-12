import React from 'react';
import Modal from '@/app/components/Modal';
import Button from '@/app/components/Button';


// Order Received Modal
export const OrderReceivedModal = ({ isOpen, onClose, onSubmit, loading }: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  loading?: boolean;
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Order Received?">
    <p>
      Please confirm that you have successfully received the item. By selecting Order Received, the held payment will be released to the seller.
    </p>
    <div className="mt-3 flex gap-3 items-center justify-center">
      <Button text="Cancel" onClick={onClose} variant="success" />
      <Button text="Order Received" loading={loading} onClick={onSubmit} variant="success" />
    </div>
  </Modal>
);

// Order Not Received Modal
export const OrderNotReceivedModal = ({ isOpen, onClose, onSubmit, loading, refundReason, setRefundReason }: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  loading?: boolean;
  refundReason: string;
  setRefundReason: (v: string) => void;
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Order not Received?">
    <p className="text-[0.9rem]">
      Please confirm that you have not received the item. By clicking Order Not Received, the order will be canceled, and your payment will be refunded to your bank account.
    </p>
    <textarea
      placeholder="Enter Refund Reason Here..."
      rows={5}
      className="w-full h-auto placeholder:text-gray text-black p-3 focus:outline-none mt-[20px]"
      value={refundReason}
      onChange={e => setRefundReason(e.target.value)}
    />
    <div className="mt-3 flex gap-3 items-center justify-center">
      <Button text="Cancel" onClick={onClose} variant="success" />
      <Button text="Submit" loading={loading} onClick={onSubmit} variant="success" />
    </div>
  </Modal>
);

// Order Cancel Modal
export const OrderCancelModal = ({ isOpen, onClose, onSubmit, loading, refundReason, setRefundReason }: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  loading?: boolean;
  refundReason: string;
  setRefundReason: (v: string) => void;
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Want to Cancel Order?">
    <p className="text-[0.9rem]">
      Please confirm that you do not want this. By clicking Submit, the order will be canceled.
    </p>
    <textarea
      placeholder="Enter Reason Here..."
      rows={5}
      className="w-full h-auto placeholder:text-gray text-black mt-[20px] p-3 focus:outline-none"
      value={refundReason}
      onChange={e => setRefundReason(e.target.value)}
    />
    <div className="mt-3 flex gap-3 items-center justify-center">
      <Button text="Cancel" onClick={onClose} variant="success" />
      <Button text="Submit" loading={loading} onClick={onSubmit} variant="success" />
    </div>
  </Modal>
);

// Add Tracking Number Modal
export const AddTrackingNumberModal = ({ isOpen, onClose, onSubmit, loading, trackingNumber, setTrackingNumber }: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  loading?: boolean;
  trackingNumber: string;
  setTrackingNumber: (v: string) => void;
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Add Shipping Tracking Number">
    <p>Please add your Shipment Tracking Number</p>
    <input
      type="text"
      placeholder="Enter Tracking Number Here..."
      className="w-full h-[45px] placeholder:text-black mt-[20px] text-black px-2 rounded focus:outline-none"
      value={trackingNumber}
      onChange={e => setTrackingNumber(e.target.value)}
    />
    <div className="mt-3 flex gap-3 items-center justify-center">
      <Button text="Cancel" onClick={onClose} variant="success" />
      <Button text="Submit" loading={loading} onClick={onSubmit} variant="success" />
    </div>
  </Modal>
); 