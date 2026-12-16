import React from "react"
import { FloatButton } from "antd";
import { DollarOutlined, FileDoneOutlined, PlusOutlined, UserAddOutlined } from '@ant-design/icons';

interface AddFloatButtonProps {
    setIsAddOpty?: (isOpen: boolean) => void;
    setIsAddPayment?: (isOpen: boolean) => void;
    setIsAddContact?: (isOpen: boolean) => void;
}

export const AddFloatButton: React.FC<AddFloatButtonProps> = ({setIsAddOpty, setIsAddPayment, setIsAddContact}) => {
    return (
        <FloatButton.Group
            trigger="click"
            type="primary"
            style={{ insetInlineEnd: 24 }}
            icon={<PlusOutlined />}
        >
            {setIsAddOpty && <FloatButton icon={<FileDoneOutlined />} onClick={() => setIsAddOpty(true)} />}
            {setIsAddPayment && <FloatButton icon={<DollarOutlined />} onClick={() => setIsAddPayment(true)}/>}
            {setIsAddContact && <FloatButton icon={<UserAddOutlined />} onClick={() => setIsAddContact(true)}/>}
        </FloatButton.Group>
    );
}
