import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native'
import React, { useCallback, useEffect, useState } from 'react'
import AddFriendModal from './addFriendModal'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getAllFriendNames, getFriendPostContent } from '@/utils/firestore'
import { useFocusEffect } from 'expo-router'
import { useRouter } from 'expo-router'
import { PostProps } from '@/types/customTypes'
import Post from '@/components/postComponent'

const Index = () => {
    const [modalVisible, setModalVisible] = useState(false);
    const [friendList, setFriendList] = useState<string[]>([])
    const [postList, setPostList] = useState<PostProps[]>([])
    const router = useRouter()

    const fetchData = async () => {
        const posts = await getFriendPostContent()
        setFriendList(await getAllFriendNames())
        setPostList(posts ?? [])
    }

    useEffect(() => {
        fetchData();
    }, [modalVisible]);

    useFocusEffect(
        useCallback(() => {
            fetchData()
        }, [])
    )

    return (
        <SafeAreaView className="flex-1 bg-slate-300">
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
        >
            {/* Friend circles */}
            <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingRight: 16 }}
            className='p-4 rounded-2xl'
            >
            <View className="flex-row">
                <TouchableOpacity
                className="bg-white justify-center items-center w-24 h-24 rounded-full border-2 border-black mr-4"
                onPress={() => setModalVisible(true)}
                >
                <Text>Add friends</Text>
                </TouchableOpacity>

                {friendList.map((name, index) => (
                <TouchableOpacity
                    key={index}
                    className="bg-neutral-50 mr-4 justify-center items-center w-24 h-24 rounded-full border-2 border-black"
                >
                    <Text className="text-xs text-center px-1 truncate">{name}</Text>
                </TouchableOpacity>
                ))}
            </View>
            </ScrollView>

            <View className='p-4 rounded-xl'>
                {/* Feed header */}
                <View className="justify-between items-center flex-row mt-3 mb-5">
                    <Text className="font-baloo-bold text-5xl">Feed</Text>
                    <TouchableOpacity onPress={() => router.push("/Social/createPost")}>
                        <Text className='font-baloo'>Add post</Text>
                    </TouchableOpacity>
                </View>

                {/* Posts */}
                {postList.length === 0 ? (
                <View className="bg-slate-100 flex-1 border mb-4 rounded-2xl p-4 shadow-sm min-h-[400px] items-center justify-center">
                    <Text className="text-gray-400">No posts yet</Text>
                </View>
                ) : (
                postList.map((post, index) => (
                    <View
                    key={index}
                    className="bg-slate-100 border mb-4 rounded-2xl p-4 shadow-sm"
                    >
                    <Post
                        username={post.username}
                        title={post.title}
                        content={post.content}
                        timeStamp={post.timeStamp}
                    />
                    </View>
                ))
                )}
            </View>

        </ScrollView>

        <AddFriendModal visible={modalVisible} onClose={() => setModalVisible(false)} />
        </SafeAreaView>
    )
}

export default Index
