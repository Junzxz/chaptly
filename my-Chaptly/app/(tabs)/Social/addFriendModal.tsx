import { useEffect, useState } from "react";
import { Modal, FlatList } from "react-native";
import { View, Text, TextInput } from "react-native";
import { TouchableOpacity } from "react-native";
import { addFriend, searchFriendName } from "@/utils/firestore";
import { UserMatch } from "@/types/customTypes";

type AddFriendModalProps = {
  visible: boolean;
  onClose: () => void;
};

const AddFriendModal = ({ visible, onClose }: AddFriendModalProps) => {
    const [name, setName] = useState('')
    const [results, setResults] = useState<UserMatch[]>()
    
    useEffect(() => {
        const delay = setTimeout(() => {
            if (name.trim()) {
                searchFriendName(name).then(setResults);
            } else {
                setResults([]);
            }
        }, 300); // debounce delay

        return () => clearTimeout(delay)
    }, [name])

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View className="flex-1 justify-center items-center bg-black/30 px-4">
                <View className="bg-white p-6 rounded-xl shadow-lg w-96">
                    <Text className="text-base mb-4">Enter friend's username!</Text>
                    <TextInput
                        placeholder="Username:"
                        className="border rounded p-2 mb-4"
                        onChangeText={setName}
                        value={name}/>
                    <FlatList
                        data={results}
                        keyExtractor={(item) => item.uid}
                        renderItem={({ item }) => (
                        <TouchableOpacity className="p-2 rounded bg-gray-100 mb-2" onPress={() => addFriend(item.uid, item.username)}>
                            <Text>{item.username}</Text>
                        </TouchableOpacity>
                        )}
                    />
                    <TouchableOpacity
                        className="bg-blue-500 px-4 py-2 rounded"
                        onPress={onClose}>
                        <Text className="text-white text-center">Close</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    )
}

export default AddFriendModal;