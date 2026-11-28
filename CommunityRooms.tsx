import React, { useState, useEffect, useRef } from 'react';
import { Channel, ChatMessage, User, VoiceParticipant, UploadedFile } from '../types';
import { 
  Hash, 
  Volume2, 
  Mic, 
  MicOff, 
  Headphones, 
  PhoneOff, 
  Send, 
  Paperclip, 
  FileText, 
  Download, 
  X, 
  AlertCircle, 
  Radio, 
  CheckCircle2, 
  ThumbsUp, 
  Flame,
  File,
  Menu,
  ChevronDown,
  Users
} from 'lucide-react';

interface CommunityRoomsProps {
  currentUser: User | null;
  onOpenAuth: () => void;
  channels: Channel[];
  messages: ChatMessage[];
  onSendMessage: (channelId: string, content: string, attachments?: UploadedFile[]) => void;
  onLikeMessage?: (messageId: string) => void;
  onlineUsers: User[];
}

const MAX_FILE_UPLOADS = 10;

export const CommunityRooms: React.FC<CommunityRoomsProps> = ({
  currentUser,
  onOpenAuth,
  channels,
  messages,
  onSendMessage,
  onLikeMessage,
  onlineUsers,
}) => {
  const [activeChannelId, setActiveChannelId] = useState<string>(channels[0]?.id || 'c-kuvendi');
  const [inputMessage, setInputMessage] = useState('');
  const [mobileChannelsOpen, setMobileChannelsOpen] = useState(false);
  const [mobileMembersOpen, setMobileMembersOpen] = useState(false);
  
  // File upload state with 10 files limit
  const [uploadedFilesCount, setUploadedFilesCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('voto_upload_count');
      return saved ? Number(saved) : 0;
    } catch {
      return 0;
    }
  });
  const [pendingFiles, setPendingFiles] = useState<UploadedFile[]>([]);
  const [uploadLimitNotice, setUploadLimitNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Voice connection state
  const [activeVoiceChannelId, setActiveVoiceChannelId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isDeafened, setIsDeafened] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [handRaised, setHandRaised] = useState(false);

  // Simulated & active voice participants in the active voice room
  const [voiceParticipants] = useState<VoiceParticipant[]>([
    {
      id: 'usr-cand-1',
      name: 'Dr. Arben Hoxha',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      role: 'candidate',
      isMuted: false,
      isSpeaking: true,
      isDeafened: false
    },
    {
      id: 'usr-cand-4',
      name: 'Dea Berisha',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
      role: 'candidate',
      isMuted: true,
      isSpeaking: false,
      isDeafened: false
    },
    {
      id: 'usr-cit-1',
      name: 'Ilir Meta',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
      role: 'citizen',
      isMuted: false,
      isSpeaking: false,
      isDeafened: false
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const activeChannel = channels.find((c) => c.id === activeChannelId) || channels[0];
  const channelMessages = messages.filter((m) => m.channelId === activeChannelId);

  // Auto scroll messages to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, activeChannelId]);

  // Persist upload count
  useEffect(() => {
    try {
      localStorage.setItem('voto_upload_count', uploadedFilesCount.toString());
    } catch (e) {
      console.error(e);
    }
  }, [uploadedFilesCount]);

  // Handle File Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (!currentUser) {
      onOpenAuth();
      return;
    }

    if (uploadedFilesCount >= MAX_FILE_UPLOADS) {
      setUploadLimitNotice(
        `Keni arritur limitin maksimal prej ${MAX_FILE_UPLOADS} dokumenteve të ngarkuara në dhomat e komunikimit.`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const availableSlots = MAX_FILE_UPLOADS - (uploadedFilesCount + pendingFiles.length);
    if (availableSlots <= 0) {
      setUploadLimitNotice(
        `Ju keni arritur kufirin maksimal prej ${MAX_FILE_UPLOADS} dokumenteve.`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    const file = files[0];
    const sizeInKb = Math.round(file.size / 1024);
    const sizeFormatted = sizeInKb > 1024 ? `${(sizeInKb / 1024).toFixed(1)} MB` : `${sizeInKb} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      const newFile: UploadedFile = {
        id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        name: file.name,
        size: sizeFormatted,
        type: file.type || 'Dokument',
        dataUrl: typeof reader.result === 'string' ? reader.result : undefined
      };

      setPendingFiles((prev) => [...prev, newFile]);
      setUploadLimitNotice(null);
    };
    reader.readAsDataURL(file);

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemovePendingFile = (id: string) => {
    setPendingFiles((prev) => prev.filter((f) => f.id !== id));
  };

  // Voice channel connection handler
  const handleJoinVoiceChannel = async (channel: Channel) => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }

    setActiveChannelId(channel.id);
    setActiveVoiceChannelId(channel.id);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          audioContextRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);

          const dataArray = new Uint8Array(analyser.frequencyBinCount);
          const checkVolume = () => {
            if (!mediaStreamRef.current) return;
            analyser.getByteFrequencyData(dataArray);
            let sum = 0;
            for (let i = 0; i < dataArray.length; i++) {
              sum += dataArray[i];
            }
            const average = sum / dataArray.length;
            setIsSpeaking(average > 15 && !isMuted);
            requestAnimationFrame(checkVolume);
          };
          checkVolume();
        }
      }
    } catch {
      console.log('Voice fallback');
    }
  };

  const handleLeaveVoice = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setActiveVoiceChannelId(null);
    setIsSpeaking(false);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() && pendingFiles.length === 0) return;
    if (!currentUser) {
      onOpenAuth();
      return;
    }

    const attachmentsToSend = pendingFiles.length > 0 ? [...pendingFiles] : undefined;
    onSendMessage(
      activeChannelId, 
      inputMessage.trim() || (attachmentsToSend ? `[Dokument: ${attachmentsToSend.map(f => f.name).join(', ')}]` : ''),
      attachmentsToSend
    );

    if (pendingFiles.length > 0) {
      setUploadedFilesCount((prev) => Math.min(MAX_FILE_UPLOADS, prev + pendingFiles.length));
      setPendingFiles([]);
    }

    setInputMessage('');
  };

  const textChannels = channels.filter((c) => c.type === 'text');
  const voiceChannels = channels.filter((c) => c.type === 'voice');

  // Helper to render channel sidebar content (shared between desktop and mobile drawer)
  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col justify-between h-full bg-zinc-950">
      <div>
        {/* Header */}
        <div className="p-4 border-b border-red-950/60 flex items-center justify-between bg-black">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-white tracking-tight text-sm">
                Dhoma Komunikimi
              </span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-600/20 text-red-400 border border-red-500/30">
                ZYRTARE
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-red-500 inline-block animate-pulse" />
              <span>{onlineUsers.length + 12} qytetarë online</span>
            </p>
          </div>
          {isMobile && (
            <button
              onClick={() => setMobileChannelsOpen(false)}
              className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-neutral-400 hover:text-white transition"
              aria-label="Mbyll menunë"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Upload Limit Status in Sidebar */}
        <div className="mx-3 mt-3 px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-neutral-400 font-semibold flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-red-400" /> Ngarkime Dokumentesh:
            </span>
            <span className={`font-mono font-bold ${uploadedFilesCount >= MAX_FILE_UPLOADS ? 'text-red-400' : 'text-neutral-200'}`}>
              {uploadedFilesCount}/{MAX_FILE_UPLOADS}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-red-600 to-rose-500 rounded-full transition-all duration-300"
              style={{ width: `${(uploadedFilesCount / MAX_FILE_UPLOADS) * 100}%` }}
            />
          </div>
        </div>

        {/* Channels List */}
        <div className="p-3 space-y-4 overflow-y-auto max-h-[calc(100vh-280px)] sm:max-h-[460px]">
          {/* Text Channels */}
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500 px-2 block mb-1.5">
              💬 KANALE BISEDE
            </span>
            <div className="space-y-0.5">
              {textChannels.map((channel) => {
                const isActive = activeChannelId === channel.id;
                return (
                  <button
                    key={channel.id}
                    onClick={() => {
                      setActiveChannelId(channel.id);
                      if (isMobile) setMobileChannelsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition ${
                      isActive
                        ? 'bg-red-600/20 text-red-300 font-bold border border-red-500/30'
                        : 'text-neutral-400 hover:text-neutral-200 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Hash className={`w-4 h-4 shrink-0 ${isActive ? 'text-red-400' : 'text-neutral-500'}`} />
                      <span className="truncate">{channel.name}</span>
                    </div>
                    {channel.activeUsersCount && (
                      <span className="text-[10px] text-neutral-500">
                        {channel.activeUsersCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Voice Channels */}
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-neutral-500 px-2 block mb-1.5">
              🔊 DHOMA ME ZË (LIVE)
            </span>
            <div className="space-y-0.5">
              {voiceChannels.map((channel) => {
                const isConnected = activeVoiceChannelId === channel.id;
                const isSelected = activeChannelId === channel.id;
                return (
                  <button
                    key={channel.id}
                    onClick={() => {
                      handleJoinVoiceChannel(channel);
                      if (isMobile) setMobileChannelsOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition ${
                      isConnected
                        ? 'bg-red-950/60 text-red-300 border border-red-500/40'
                        : isSelected
                        ? 'bg-zinc-900 text-neutral-200'
                        : 'text-neutral-400 hover:text-neutral-200 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Volume2
                        className={`w-4 h-4 shrink-0 ${
                          isConnected ? 'text-red-400 animate-pulse' : 'text-neutral-500'
                        }`}
                      />
                      <span className="truncate">{channel.name}</span>
                    </div>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        isConnected
                          ? 'bg-red-600/20 text-red-300 font-bold'
                          : 'text-neutral-500'
                      }`}
                    >
                      {isConnected ? 'I Lidhur' : `${channel.activeUsersCount || 5}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Current User Bottom Bar */}
      <div className="p-3 bg-black border-t border-red-950/60 flex items-center justify-between shrink-0">
        {currentUser ? (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-red-600"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-red-500 ring-2 ring-black" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
              <span className="text-[10px] text-red-400 font-semibold block capitalize">
                {currentUser.role === 'admin'
                  ? '🛡️ Admin'
                  : currentUser.role === 'candidate'
                  ? '🏛️ Kandidat'
                  : '👤 Qytetar'}
              </span>
            </div>
          </div>
        ) : (
          <button
            onClick={() => {
              if (isMobile) setMobileChannelsOpen(false);
              onOpenAuth();
            }}
            className="w-full py-2 px-3 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 transition text-center"
          >
            Kyçu për të biseduar
          </button>
        )}

        {currentUser && (
          <div className="flex items-center gap-1">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-1.5 rounded-lg transition ${
                isMuted ? 'text-red-400 bg-red-500/10' : 'text-neutral-400 hover:text-white'
              }`}
              title={isMuted ? 'Aktivizo Mikrofonin' : 'Mbyll Mikrofonin'}
            >
              {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsDeafened(!isDeafened)}
              className={`p-1.5 rounded-lg transition ${
                isDeafened ? 'text-red-400 bg-red-500/10' : 'text-neutral-400 hover:text-white'
              }`}
              title={isDeafened ? 'Aktivizo Zërin' : 'Mbyll Dëgjimin'}
            >
              <Headphones className="w-4 h-4" />
            </button>
            {activeVoiceChannelId && (
              <button
                onClick={handleLeaveVoice}
                className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/20 transition"
                title="Shkëputu nga Dhoma e Zërit"
              >
                <PhoneOff className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  // Helper to render members list
  const renderMembersContent = (isMobile = false) => (
    <div className="p-4 overflow-y-auto h-full space-y-4 bg-zinc-950">
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-red-500" />
          <span>Anëtarë në Dhomë ({onlineUsers.length})</span>
        </span>
        {isMobile && (
          <button
            onClick={() => setMobileMembersOpen(false)}
            className="p-1 rounded-lg text-neutral-400 hover:text-white bg-zinc-900"
            aria-label="Mbyll listën"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div>
        <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider block mb-1">
          ADMINISTRATORË
        </span>
        {onlineUsers
          .filter((u) => u.role === 'admin')
          .map((u) => (
            <div key={u.id} className="flex items-center gap-2 py-1">
              <img src={u.avatar} alt={u.name} className="w-6 h-6 rounded-full object-cover ring-1 ring-red-600" />
              <span className="text-xs text-neutral-200 font-semibold truncate">{u.name}</span>
            </div>
          ))}
      </div>

      <div>
        <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider block mb-1">
          KANDIDATË ZYRTARË
        </span>
        {onlineUsers
          .filter((u) => u.role === 'candidate')
          .map((u) => (
            <div key={u.id} className="flex items-center gap-2 py-1">
              <img src={u.avatar} alt={u.name} className="w-6 h-6 rounded-full object-cover" />
              <span className="text-xs text-neutral-200 font-semibold truncate">{u.name}</span>
            </div>
          ))}
      </div>

      <div>
        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
          QYTETARË AKTIVË
        </span>
        {onlineUsers
          .filter((u) => u.role === 'citizen')
          .map((u) => (
            <div key={u.id} className="flex items-center gap-2 py-1">
              <img src={u.avatar} alt={u.name} className="w-6 h-6 rounded-full object-cover" />
              <span className="text-xs text-neutral-300 truncate">{u.name}</span>
            </div>
          ))}
      </div>
    </div>
  );

  return (
    <div className="flex h-[calc(100vh-140px)] min-h-[550px] sm:h-[750px] max-h-[85vh] w-full rounded-2xl sm:rounded-3xl bg-black border border-red-950/80 shadow-2xl overflow-hidden text-neutral-200 relative">
      {/* 1. Left Channel Sidebar (Desktop: visible md+, Mobile: hidden) */}
      <div className="w-64 lg:w-72 bg-zinc-950 border-r border-red-950/60 hidden md:flex flex-col justify-between shrink-0">
        {renderSidebarContent(false)}
      </div>

      {/* Mobile Channels Drawer Overlay */}
      {mobileChannelsOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex animate-fade-in">
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileChannelsOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] h-full bg-zinc-950 border-r border-red-950/80 shadow-2xl z-10 flex flex-col justify-between">
            {renderSidebarContent(true)}
          </div>
        </div>
      )}

      {/* Mobile Members Drawer Overlay */}
      {mobileMembersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end animate-fade-in">
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileMembersOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-zinc-950 border-l border-red-950/80 shadow-2xl z-10 overflow-y-auto">
            {renderMembersContent(true)}
          </div>
        </div>
      )}

      {/* 2. Center Content Area (Takes 100% width on mobile) */}
      <div className="flex-1 flex flex-col min-w-0 bg-neutral-950">
        {/* Channel Header Bar */}
        <div className="h-14 px-3 sm:px-5 border-b border-red-950/60 flex items-center justify-between bg-black/80 shrink-0">
          <div className="flex items-center gap-2 truncate min-w-0">
            {/* Mobile Channel Selector Trigger Button */}
            <button
              onClick={() => setMobileChannelsOpen(true)}
              className="md:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-bold text-white shrink-0 active:scale-95 transition"
              title="Zgjidh Kanalin"
            >
              <Menu className="w-4 h-4 text-red-500 shrink-0" />
              <span className="truncate max-w-[130px]">#{activeChannel.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            </button>

            {/* Desktop Channel Title */}
            <div className="hidden md:flex items-center gap-2 truncate">
              {activeChannel.type === 'text' ? (
                <Hash className="w-5 h-5 text-red-500 shrink-0" />
              ) : (
                <Volume2 className="w-5 h-5 text-red-500 shrink-0" />
              )}
              <h3 className="font-bold text-white text-sm sm:text-base truncate">
                {activeChannel.name}
              </h3>
              {activeChannel.topic && (
                <>
                  <span className="text-zinc-700">|</span>
                  <p className="text-xs text-neutral-400 truncate">
                    {activeChannel.topic}
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-neutral-400 hidden sm:inline-flex items-center gap-1">
              <FileText className="w-3.5 h-3.5 text-red-400" />
              <span>Limit: max 10 dokumente</span>
            </span>

            {activeChannel.type === 'voice' && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-red-950/60 text-red-300 border border-red-600/40">
                <Radio className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-pulse text-red-400" />
                <span className="hidden sm:inline">Debat me Zë Live</span>
                <span className="sm:hidden">Live</span>
              </span>
            )}

            {/* Mobile Members Toggle Button */}
            <button
              onClick={() => setMobileMembersOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-neutral-400 hover:text-white transition flex items-center gap-1 text-xs"
              title="Shiko anëtarët në dhomë"
            >
              <Users className="w-4 h-4 text-neutral-400" />
              <span className="text-[10px] font-bold text-red-400">{onlineUsers.length}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Channel View */}
        {activeChannel.type === 'voice' ? (
          /* Voice Stage UI (Flag) */
          <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between overflow-y-auto bg-gradient-to-b from-black to-zinc-950">
            <div className="text-center max-w-lg mx-auto mb-4">
              <h4 className="text-base sm:text-lg font-bold text-white">
                Salla e Hapur e Komunikimit me Zë
              </h4>
              <p className="text-xs text-neutral-400 mt-1">
                Këtu kandidatët dhe qytetarët debatojnë me zë në kohë reale mbi vizionin për Shqipërinë e Re.
              </p>
            </div>

            {/* Stage Speakers Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto w-full">
              {currentUser && activeVoiceChannelId === activeChannel.id && (
                <div
                  className={`p-3 sm:p-4 rounded-2xl bg-zinc-900 border text-center relative flex flex-col items-center justify-center transition-all ${
                    isSpeaking
                      ? 'border-red-500 ring-4 ring-red-500/30 bg-red-950/30'
                      : 'border-zinc-800'
                  }`}
                >
                  <div className="relative mb-2">
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-red-600"
                    />
                    {isSpeaking && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-4 w-4 bg-red-600"></span>
                      </span>
                    )}
                  </div>
                  <h5 className="text-xs font-bold text-white truncate max-w-full">
                    {currentUser.name} (Ti)
                  </h5>
                  <span className="text-[10px] text-red-400 font-semibold block capitalize">
                    {currentUser.role}
                  </span>

                  <div className="mt-2 flex items-center gap-1.5 text-xs">
                    {isMuted ? (
                      <span className="p-1 rounded bg-red-950 text-red-400">
                        <MicOff className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <span className="p-1 rounded bg-zinc-800 text-red-400">
                        <Mic className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {handRaised && (
                      <span className="p-1 rounded bg-amber-500/20 text-amber-300">✋ Fjala</span>
                    )}
                  </div>
                </div>
              )}

              {voiceParticipants.map((speaker) => (
                <div
                  key={speaker.id}
                  className={`p-3 sm:p-4 rounded-2xl bg-zinc-900/60 border text-center relative flex flex-col items-center justify-center transition ${
                    speaker.isSpeaking
                      ? 'border-red-500 ring-2 ring-red-500/40'
                      : 'border-zinc-850'
                  }`}
                >
                  <div className="relative mb-2">
                    <img
                      src={speaker.avatar}
                      alt={speaker.name}
                      className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-zinc-700"
                    />
                    {speaker.isSpeaking && (
                      <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-600"></span>
                      </span>
                    )}
                  </div>
                  <h5 className="text-xs font-bold text-white truncate max-w-full">
                    {speaker.name}
                  </h5>
                  <span className="text-[10px] text-red-400 font-semibold block capitalize">
                    {speaker.role === 'candidate' ? '🏛️ Kandidat Zyrtar' : '👤 Qytetar'}
                  </span>

                  <div className="mt-2 flex items-center gap-1 text-[11px] text-neutral-400">
                    {speaker.isSpeaking ? (
                      <span className="text-red-400 font-bold flex items-center gap-1">
                        <Volume2 className="w-3 h-3" /> Duke folur...
                      </span>
                    ) : speaker.isMuted ? (
                      <span className="text-zinc-500 flex items-center gap-1">
                        <MicOff className="w-3 h-3" /> Pa zë
                      </span>
                    ) : (
                      <span className="text-zinc-500">Në pritje</span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom voice stage buttons */}
            <div className="p-3 sm:p-4 rounded-2xl bg-black border border-red-950/60 flex flex-wrap items-center justify-center gap-2 sm:gap-4 mt-4 sm:mt-6">
              {activeVoiceChannelId === activeChannel.id ? (
                <>
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition ${
                      isMuted
                        ? 'bg-red-600 hover:bg-red-500 text-white'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-neutral-200'
                    }`}
                  >
                    {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{isMuted ? 'Aktivizo Mikrofonin' : 'Mbyll Mikrofonin'}</span>
                  </button>

                  <button
                    onClick={() => setHandRaised(!handRaised)}
                    className={`flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold transition ${
                      handRaised
                        ? 'bg-amber-600 hover:bg-amber-500 text-white'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-neutral-200'
                    }`}
                  >
                    <span>✋ {handRaised ? 'Ule Dorën' : 'Kërko Fjalën'}</span>
                  </button>

                  <button
                    onClick={handleLeaveVoice}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold text-white bg-red-700 hover:bg-red-600 transition"
                  >
                    <PhoneOff className="w-4 h-4" />
                    <span>Largoje nga Zëri</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => handleJoinVoiceChannel(activeChannel)}
                  className="flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-lg shadow-red-950/60 transition active:scale-95"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Bashkohu me Zë në këtë Dhomë</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Text Chat UI with Document Upload limit of 10 */
          <div className="flex-1 flex flex-col justify-between overflow-hidden">
            {/* Limit Warning banner if triggered */}
            {uploadLimitNotice && (
              <div className="p-3 bg-red-950/80 border-b border-red-700/60 text-red-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{uploadLimitNotice}</span>
                </div>
                <button
                  onClick={() => setUploadLimitNotice(null)}
                  className="text-red-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Messages Feed */}
            <div className="flex-1 p-3 sm:p-5 overflow-y-auto space-y-3.5 sm:space-y-4">
              <div className="p-3 sm:p-4 rounded-2xl bg-black border border-red-950/60 mb-4 sm:mb-6">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-red-600/20 text-red-400 flex items-center justify-center mb-2">
                  <Hash className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <h4 className="text-sm sm:text-base font-bold text-white">
                  Mirësevini te #{activeChannel.name}!
                </h4>
                <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                  {activeChannel.description} Mund të bisedoni lirisht dhe të ngarkoni dokumente për propozimet tuaja (limiti deri në 10 ngarkime).
                </p>
              </div>

              {channelMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="flex items-start gap-2.5 sm:gap-3.5 group hover:bg-zinc-900/50 -mx-1 sm:-mx-3 px-2 sm:px-3 py-2 rounded-xl transition"
                >
                  <img
                    src={msg.userAvatar}
                    alt={msg.userName}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl object-cover ring-2 ring-zinc-800 shrink-0 mt-0.5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1">
                      <span className="font-bold text-white text-xs sm:text-sm truncate max-w-[140px] sm:max-w-none">
                        {msg.userName}
                      </span>
                      <span
                        className={`text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          msg.userRole === 'admin'
                            ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                            : msg.userRole === 'candidate'
                            ? 'bg-zinc-800 text-red-300 border border-zinc-700'
                            : 'bg-zinc-900 text-neutral-400'
                        }`}
                      >
                        {msg.userRole === 'admin'
                          ? 'ADMIN'
                          : msg.userRole === 'candidate'
                          ? 'KANDIDAT'
                          : 'QYTETAR'}
                      </span>
                      <span className="text-[10px] text-zinc-500">{msg.timestamp}</span>
                    </div>

                    <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed font-normal break-words whitespace-pre-wrap">
                      {msg.content}
                    </p>

                    {/* Uploaded Documents attachments rendering */}
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {msg.attachments.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center gap-2.5 p-2 sm:p-2.5 rounded-xl bg-zinc-900 border border-red-950/80 hover:border-red-700/50 transition w-full sm:w-auto max-w-sm"
                          >
                            <div className="w-8 h-8 rounded-lg bg-red-600/20 text-red-400 flex items-center justify-center shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-white truncate">{file.name}</p>
                              <span className="text-[10px] text-neutral-400 font-mono">{file.size}</span>
                            </div>
                            {file.dataUrl && (
                              <a
                                href={file.dataUrl}
                                download={file.name}
                                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-neutral-300 transition shrink-0"
                                title="Shkarko dokumentin"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (!currentUser) {
                            onOpenAuth();
                            return;
                          }
                          onLikeMessage?.(msg.id);
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition active:scale-95 ${
                          (msg.likes && msg.likes > 0)
                            ? 'bg-red-950/70 text-red-400 border border-red-500/40 hover:bg-red-900/60 shadow-sm shadow-red-950/50'
                            : 'bg-zinc-900 text-neutral-400 hover:text-white hover:bg-zinc-850'
                        }`}
                        title="Pëlqe mesazhin"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{msg.likes ?? 0}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form with File Upload */}
            <div className="p-3 sm:p-4 bg-black border-t border-red-950/60">
              {/* Pending files strip */}
              {pendingFiles.length > 0 && (
                <div className="mb-2.5 flex flex-wrap gap-1.5 sm:gap-2 animate-fade-in">
                  {pendingFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-zinc-900 border border-red-600/50 text-xs text-white"
                    >
                      <File className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span className="truncate max-w-[110px] sm:max-w-[150px] font-medium">{file.name}</span>
                      <span className="text-[10px] text-neutral-400 hidden sm:inline">({file.size})</span>
                      <button
                        type="button"
                        onClick={() => handleRemovePendingFile(file.id)}
                        className="text-neutral-400 hover:text-red-400 ml-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {currentUser ? (
                <form onSubmit={handleSend} className="relative flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileChange}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.zip"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (uploadedFilesCount >= MAX_FILE_UPLOADS) {
                        setUploadLimitNotice(
                          `Keni arritur limitin maksimal prej ${MAX_FILE_UPLOADS} dokumenteve të ngarkuara në dhomat e komunikimit.`
                        );
                      } else {
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border transition shrink-0 ${
                      uploadedFilesCount >= MAX_FILE_UPLOADS
                        ? 'bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed'
                        : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-red-400'
                    }`}
                    title={
                      uploadedFilesCount >= MAX_FILE_UPLOADS
                        ? `Limiti i arritur (${uploadedFilesCount}/${MAX_FILE_UPLOADS})`
                        : `Ngarko dokument (${uploadedFilesCount}/${MAX_FILE_UPLOADS})`
                    }
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <div className="relative flex-1 flex items-center min-w-0">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder={`Shkruaj në #${activeChannel.name}...`}
                      className="w-full pl-3 sm:pl-4 pr-11 sm:pr-12 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-zinc-900 border border-zinc-800 text-white text-xs sm:text-sm placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-red-600 min-w-0"
                    />
                    <button
                      type="submit"
                      disabled={!inputMessage.trim() && pendingFiles.length === 0}
                      className="absolute right-1.5 sm:right-2 p-1.5 sm:p-2 rounded-lg sm:rounded-xl text-white bg-red-600 hover:bg-red-500 transition disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                      title="Dërgo mesazhin"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 p-3 rounded-2xl bg-zinc-900 border border-zinc-800 text-xs text-center sm:text-left">
                  <span className="text-neutral-400">
                    Duhet të kyçeni me llogari për të dërguar mesazhe dhe dokumente.
                  </span>
                  <button
                    onClick={onOpenAuth}
                    className="w-full sm:w-auto px-4 py-1.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 transition shrink-0"
                  >
                    Kyçu Tani
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. Right Sidebar: Channel Members (Desktop: lg+) */}
      <div className="w-56 bg-zinc-950 border-l border-red-950/60 hidden lg:block overflow-y-auto shrink-0">
        {renderMembersContent(false)}
      </div>
    </div>
  );
};
