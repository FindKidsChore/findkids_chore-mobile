import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import {
  VideoTrack,
  useParticipants,
  useRoomContext,
  useTracks,
} from "@livekit/react-native";
import { Track } from "livekit-client";

interface GroupCallGridProps {
  isVideoCall: boolean;
}

export const GroupCallGrid = ({ isVideoCall }: GroupCallGridProps) => {
  const room = useRoomContext();
  const participants = useParticipants();
  const cameraTracks = useTracks([Track.Source.Camera]);
  const tileWidth = participants.length <= 1 ? "100%" : "50%";
  const tileHeight = participants.length <= 2 ? "100%" : "50%";

  return (
    <View className="flex-1 flex-row flex-wrap bg-slate-950">
      {participants.map((participant) => {
        const cameraTrack = cameraTracks.find(
          (track) => track.participant.identity === participant.identity,
        );
        const isLocal = participant.identity === room.localParticipant.identity;
        const name = participant.name || (isLocal ? "Bạn" : "Thành viên");
        return (
          <View
            key={participant.identity}
            className="overflow-hidden border border-slate-800 bg-slate-900"
            style={{ width: tileWidth, height: tileHeight }}
          >
            {isVideoCall && cameraTrack ? (
              <VideoTrack
                trackRef={cameraTrack}
                style={{ width: "100%", height: "100%" }}
                objectFit="cover"
              />
            ) : (
              <View className="flex-1 items-center justify-center">
                <View className="h-20 w-20 items-center justify-center rounded-full bg-lime-300/15">
                  <Ionicons name="person" size={42} color="#D9F99D" />
                </View>
              </View>
            )}
            <View className="absolute bottom-3 left-3 right-3 flex-row items-center">
              <Text
                className="flex-1 font-bold text-slate-50"
                numberOfLines={1}
              >
                {name}
              </Text>
              {!participant.isMicrophoneEnabled && (
                <Ionicons name="mic-off" size={17} color="#FDA4AF" />
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
};
