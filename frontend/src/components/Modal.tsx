import {
    Modal as ChakraModal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalFooter,
    ModalBody,
    ModalCloseButton,
    Button
} from '@chakra-ui/react';
import React from 'react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    onConfirm?: () => void;
    confirmText?: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, onConfirm, confirmText = 'Onayla' }) => {
    return (
        <ChakraModal isOpen={isOpen} onClose={onClose} isCentered>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>{title}</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    {children}
                </ModalBody>
                {onConfirm && (
                    <ModalFooter>
                        <Button variant="ghost" mr={3} onClick={onClose}>
                            İptal
                        </Button>
                        <Button colorScheme="blue" onClick={onConfirm}>
                            {confirmText}
                        </Button>
                    </ModalFooter>
                )}
            </ModalContent>
        </ChakraModal>
    );
};

export default Modal;