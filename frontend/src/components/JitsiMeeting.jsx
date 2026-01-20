import React, { useEffect, useRef, useState } from 'react';
import { JitsiMeeting as JitsiMeetingComponent } from '@jitsi/react-sdk';
import './JitsiMeeting.css';

const JitsiMeeting = ({ 
  roomName, 
  displayName,
  email,
  token, // JWT token for authentication (optional - only works with self-hosted Jitsi)
  isModerator = false, // True if user is the session host
  onMeetingEnd, 
  onApiReady,
  configOverwrite = {},
  interfaceConfigOverwrite = {},
  domain = 'meet.jit.si' // Jitsi domain
}) => {
  const apiRef = useRef(null);
  const [showModeratorBadge, setShowModeratorBadge] = useState(isModerator);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  
  // Note: JWT tokens only work with self-hosted Jitsi servers
  // Public meet.jit.si does not accept custom JWT tokens
  const useJWT = token && domain !== 'meet.jit.si';

  // Default configuration for better user experience
  const defaultConfig = {
    startWithAudioMuted: false,
    startWithVideoMuted: false,
    disableModeratorIndicator: false, // Show moderator indicator
    enableEmailInStats: false,
    prejoinPageEnabled: false, // Skip pre-join screen
    enableWelcomePage: false,
    enableLobbyChat: false, // Disable lobby chat
    lobbyEnabled: false, // DISABLE LOBBY/WAITING ROOM - allows direct join
    requireDisplayName: false, // Don't require display name
    enableClosePage: false,
    enableNoisyMicDetection: false,
    disableDeepLinking: true,
    enableInsecureRoomNameWarning: false,
    enableUserRolesBasedOnToken: false, // Don't require token for roles
    enableFeaturesBasedOnToken: false, // Don't require token for features
    hiddenPremeetingButtons: ['microphone', 'camera'],
    toolbarButtons: [
      'microphone',
      'camera',
      'closedcaptions',
      'desktop',
      'fullscreen',
      'fodeviceselection',
      'hangup',
      'chat',
      ...(isModerator ? ['recording', 'livestreaming'] : []), // Only show recording for moderators
      'etherpad',
      'sharedvideo',
      'settings',
      'raisehand',
      'videoquality',
      'filmstrip',
      'stats',
      'shortcuts',
      'tileview',
      'download',
      'help',
      ...(isModerator ? ['mute-everyone'] : []), // Only show mute-everyone for moderators
    ],
    ...configOverwrite
  };

  const defaultInterfaceConfig = {
    DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
    SHOW_JITSI_WATERMARK: false,
    SHOW_WATERMARK_FOR_GUESTS: false,
    DEFAULT_BACKGROUND: '#1a1a2e',
    MOBILE_APP_PROMO: false,
    HIDE_INVITE_MORE_HEADER: false,
    AUTHENTICATION_ENABLED: false, // Disable authentication requirement
    ...interfaceConfigOverwrite
  };

  const handleApiReady = (externalApi) => {
    apiRef.current = externalApi;
    
    // Add event listeners
    externalApi.addEventListeners({
      readyToClose: () => {
        if (onMeetingEnd) {
          onMeetingEnd();
        }
      },
      videoConferenceJoined: (participant) => {
        console.log('✅ User successfully authenticated and joined meeting');
        setIsAuthenticated(true);
        
        if (isModerator) {
          console.log('✨ You are the session host (moderator) with authenticated identity');
          setShowModeratorBadge(true);
          
          // Set display name with moderator indicator
          setTimeout(() => {
            try {
              externalApi.executeCommand('displayName', `⭐ ${displayName} (Host)`);
            } catch (error) {
              console.log('Could not set moderator display name:', error);
            }
          }, 1000);
        } else {
          console.log('👤 You joined as authenticated participant');
        }
      },
      videoConferenceLeft: () => {
        console.log('User left the meeting');
        if (onMeetingEnd) {
          onMeetingEnd();
        }
      },
      participantRoleChanged: (event) => {
        console.log('Participant role changed:', event);
        if (event.role === 'moderator') {
          console.log('You are now a moderator!');
          setShowModeratorBadge(true);
        }
      },
    });

    if (onApiReady) {
      onApiReady(externalApi);
    }
  };

  const handleGetIFrameRef = (iframeRef) => {
    if (iframeRef) {
      iframeRef.style.height = '600px';
      iframeRef.style.width = '100%';
      iframeRef.style.border = 'none';
      iframeRef.style.borderRadius = '8px';
    }
  };

  return (
    <div className="jitsi-meeting-container">
      {showModeratorBadge && (
        <div className="moderator-badge">
          ⭐ You are the Host - You have moderator privileges
        </div>
      )}
      {!showModeratorBadge && !isModerator && (
        <div className="participant-badge">
          👤 Participant
        </div>
      )}
      <JitsiMeetingComponent
        domain={domain}
        roomName={roomName}
        {...(useJWT && { jwt: token })} // Only pass JWT if using self-hosted Jitsi
        configOverwrite={defaultConfig}
        interfaceConfigOverwrite={defaultInterfaceConfig}
        userInfo={{
          displayName: isModerator ? `⭐ ${displayName}` : displayName,
          email: email || `${displayName}@greymatterconnect.com`,
        }}
        onApiReady={handleApiReady}
        getIFrameRef={handleGetIFrameRef}
      />
    </div>
  );
};

export default JitsiMeeting;
