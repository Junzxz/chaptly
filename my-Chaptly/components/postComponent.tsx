import { View, Text } from 'react-native';
import React from 'react';
import { PostProps } from '@/types/customTypes';

const Post = ({ username, title, content, timeStamp }: PostProps) => {
  return (
    <View>
      {/* Header: Username + Timestamp */}
      <View className="flex-row justify-between items-center mb-2">
        <Text className="text-sm font-semibold text-neutral-700">@{username}</Text>
        <Text className="text-xs text-neutral-500">{timeStamp}</Text>
      </View>

      {/* Title */}
      <View className="mb-1">
        <Text className="text-lg font-bold text-neutral-800">{title}</Text>
      </View>

      {/* Content */}
      <View>
        <Text className="text-base text-neutral-700">{content}</Text>
      </View>
    </View>
  );
};

export default Post;
