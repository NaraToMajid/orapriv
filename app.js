// Konfigurasi Supabase
const supabaseUrl = 'https://bxhrnnwfqlsoviysqcdw.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ4aHJubndmcWxzb3ZpeXNxY2R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3ODkzNDIsImV4cCI6MjA4MTM2NTM0Mn0.O7fpv0TrDd-8ZE3Z9B5zWyAuWROPis5GRnKMxmqncX8';
const supabaseclient = supabase.createClient(supabaseUrl, supabaseKey);

// Elemen DOM
const setNama = document.getElementById('setNama');
const pilih = document.getElementById('pilih');
const chat = document.getElementById('chat');
const namaInput = document.getElementById('namaInput');
const namaTombol = document.getElementById('namaTombol');
const katWrapper = document.getElementById('katWrapper');
const roomWrapper = document.getElementById('roomWrapper');
const mulai = document.getElementById('mulai');
const kembali = document.getElementById('kembali');
const roomNama = document.getElementById('roomNama');
const onlineCountText = document.getElementById('onlineCountText');
const onlineIndicator = document.getElementById('onlineIndicator');
const onlineText = document.getElementById('onlineText');
const editNamaBtn = document.getElementById('editNamaBtn');
const pesanContainer = document.getElementById('pesanContainer');
const inputPesan = document.getElementById('inputPesan');
const kirim = document.getElementById('kirim');
const prevKat = document.getElementById('prevKat');
const nextKat = document.getElementById('nextKat');
const prevRoom = document.getElementById('prevRoom');
const nextRoom = document.getElementById('nextRoom');
const btnFile = document.getElementById('btnFile');
const btnEmoji = document.getElementById('btnEmoji');
const emojiPicker = document.getElementById('emojiPicker');
const fileInput = document.getElementById('fileInput');
const editNamaModal = document.getElementById('editNamaModal');
const closeEditModal = document.getElementById('closeEditModal');
const cancelEdit = document.getElementById('cancelEdit');
const editNamaInput = document.getElementById('editNamaInput');
const saveNama = document.getElementById('saveNama');
const loading = document.getElementById('loading');

// State aplikasi
let namaUser = '';
let userId = '';
let katTerpilih = null;
let roomTerpilih = null;
let posisiKat = 0;
let posisiRoom = 0;
const katItems = [];
const roomItems = [];
let currentRoomCode = '';
let pollingInterval = null;
let lastMessageId = null;
let isPollingActive = false;
let activityInterval = null;

// Emoji
const emojis = [
    '😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚',
    '😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥',
    '😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','🤯','🤠','🥳','😎','🤓',
    '🧐','😕','😟','🙁','😮','😯','😲','😳','🥺','😦','😧','😨','😰','😥','😢','😭','😱','😖','😣','😞',
    '😓','😩','😫','🥱','😤','😡','😠','🤬','😈','👿','💀','☠️','💩','🤡','👹','👺','👻','👽','👾','🤖',
    '😺','😸','😹','😻','😼','😽','🙀','😿','😾','🙈','🙉','🙊','💋','💌','💘','💝','💖','💗','💓','💞',
    '💕','💟','❣️','💔','❤️','🧡','💛','💚','💙','💜','🖤','💯','💢','💥','💫','💦','💨','🕳️','💣','💬',
    '👁️‍🗨️','🗨️','🗯️','💭','💤','👋','🤚','🖐️','✋','🖖','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉',
    '👆','🖕','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏','✍️','💅','🤳','💪',
    '🦾','🦿','🦵','🦶','👂','🦻','👃','🧠','🦷','🦴','👀','👁️','👅','👄','👶','🧒','👦','👧','🧑','👨',
    '👩','🧔','🧔‍♀️','🧔‍♂️','👨‍🦰','👩‍🦰','👨‍🦱','👩‍🦱','👨‍🦲','👩‍🦲','👨‍🦳','👩‍🦳','🧑‍🦰','🧑‍🦱','🧑‍🦲','🧑‍🦳','👱','👱‍♂️','👱‍♀️','🧓',
    '👴','👵','🙍','🙍‍♂️','🙍‍♀️','🙎','🙎‍♂️','🙎‍♀️','🙅','🙅‍♂️','🙅‍♀️','🙆','🙆‍♂️','🙆‍♀️','💁','💁‍♂️','💁‍♀️','🙋','🙋‍♂️','🙋‍♀️'
];

// Inisialisasi
function init() {
    initEmojiPicker();
    initKategori();
    initRoom();
    
    // Cek user dari localStorage
    const savedUser = localStorage.getItem('chat_user');
    if (savedUser) {
        try {
            const userData = JSON.parse(savedUser);
            namaUser = userData.username;
            userId = userData.id;
            setNama.classList.add('hidden');
            pilih.style.display = 'flex';
            updateOnlineCount();
        } catch (e) {
            localStorage.removeItem('chat_user');
        }
    }
    
    setupEventListeners();
    console.log('Aplikasi diinisialisasi');
}

// Inisialisasi emoji picker
function initEmojiPicker() {
    emojiPicker.innerHTML = '';
    emojis.forEach(emoji => {
        const span = document.createElement('span');
        span.className = 'emoji';
        span.textContent = emoji;
        span.onclick = () => {
            inputPesan.value += emoji;
            inputPesan.focus();
            emojiPicker.classList.remove('show');
            updateActivity();
        };
        emojiPicker.appendChild(span);
    });
}

// Inisialisasi kategori
function initKategori() {
    for (let i = 65; i <= 90; i++) {
        katItems.push(String.fromCharCode(i));
    }
    tampilkanKat();
}

// Inisialisasi room
function initRoom() {
    for (let i = 1; i <= 100; i++) {
        roomItems.push(i.toString().padStart(3, '0'));
    }
    tampilkanRoom();
}

// Tampilkan kategori
function tampilkanKat() {
    katWrapper.innerHTML = '';
    
    for (let i = -2; i <= 2; i++) {
        const index = (posisiKat + i + katItems.length) % katItems.length;
        const item = document.createElement('div');
        item.className = 'item';
        if (i === 0) item.classList.add('selected');
        item.textContent = katItems[index];
        item.dataset.index = index;
        
        item.onclick = () => pilihKat(index);
        katWrapper.appendChild(item);
    }
    
    katTerpilih = katItems[posisiKat];
    cekMulai();
    updateOnlineCount();
}

// Tampilkan room
function tampilkanRoom() {
    roomWrapper.innerHTML = '';
    
    for (let i = -2; i <= 2; i++) {
        const index = (posisiRoom + i + roomItems.length) % roomItems.length;
        const item = document.createElement('div');
        item.className = 'item';
        if (i === 0) item.classList.add('selected');
        item.textContent = roomItems[index];
        item.dataset.index = index;
        
        item.onclick = () => pilihRoom(index);
        roomWrapper.appendChild(item);
    }
    
    roomTerpilih = roomItems[posisiRoom];
    cekMulai();
    updateOnlineCount();
}

// Pilih kategori
function pilihKat(index) {
    posisiKat = index;
    tampilkanKat();
}

// Pilih room
function pilihRoom(index) {
    posisiRoom = index;
    tampilkanRoom();
}

// Navigasi kategori
function navigasiKat(arah) {
    posisiKat = (posisiKat + arah + katItems.length) % katItems.length;
    tampilkanKat();
}

// Navigasi room
function navigasiRoom(arah) {
    posisiRoom = (posisiRoom + arah + roomItems.length) % roomItems.length;
    tampilkanRoom();
}

// Cek tombol mulai
function cekMulai() {
    mulai.disabled = !(katTerpilih && roomTerpilih);
}

// Update online count
async function updateOnlineCount() {
    if (!katTerpilih || !roomTerpilih) return;
    
    const roomCode = `${katTerpilih}-${roomTerpilih}`;
    
    try {
        const { count, error } = await supabaseclient
            .from('online_status_orraprriv')
            .select('*', { count: 'exact', head: true })
            .eq('room_code', roomCode)
            .eq('is_online', true)
            .gt('last_activity', new Date(Date.now() - 30000).toISOString());
        
        if (error) throw error;
        
        const onlineCount = count || 0;
        onlineCountText.textContent = `${onlineCount} online`;
        
        if (currentRoomCode === roomCode) {
            onlineText.textContent = `${onlineCount} online`;
        }
    } catch (error) {
        console.error('Error updating online count:', error);
    }
}

// Set nama user
async function setNamaUser() {
    const nama = namaInput.value.trim();
    if (!nama) {
        alert('Masukkan nama terlebih dahulu');
        return;
    }
    
    try {
        // Cek atau buat user
        const { data: existingUser, error: checkError } = await supabaseclient
            .from('users_orraprriv')
            .select('id, display_name')
            .eq('username', nama)
            .single();
        
        let newUserId;
        
        if (checkError && checkError.code === 'PGRST116') {
            // User tidak ada, buat baru
            const { data: newUser, error: createError } = await supabaseclient
                .from('users_orraprriv')
                .insert([{ 
                    username: nama,
                    display_name: nama
                }])
                .select()
                .single();
            
            if (createError) throw createError;
            newUserId = newUser.id;
        } else if (checkError) {
            throw checkError;
        } else {
            // User sudah ada
            newUserId = existingUser.id;
        }
        
        // Simpan di localStorage
        const userData = {
            id: newUserId,
            username: nama,
            display_name: nama
        };
        localStorage.setItem('chat_user', JSON.stringify(userData));
        
        namaUser = nama;
        userId = newUserId;
        setNama.classList.add('hidden');
        pilih.style.display = 'flex';
        
        updateOnlineCount();
        
    } catch (error) {
        console.error('Error setting username:', error);
        alert('Terjadi kesalahan saat menyimpan nama');
    }
}

// Mulai chat
async function mulaiChat() {
    if (!katTerpilih || !roomTerpilih || !userId) return;
    
    currentRoomCode = `${katTerpilih}-${roomTerpilih}`;
    roomNama.textContent = currentRoomCode;
    
    console.log('Memulai chat di room:', currentRoomCode);
    
    try {
        // Set online status
        await setOnlineStatus(true);
        
        // Update UI
        pilih.style.display = 'none';
        chat.style.display = 'flex';
        
        // Load pesan pertama kali
        await loadPesan();
        
        // Mulai polling
        startPolling();
        
        // Mulai tracking activity
        startActivityTracking();
        
        // Fokus input
        setTimeout(() => {
            inputPesan.focus();
            console.log('Polling aktif:', isPollingActive);
        }, 100);
        
    } catch (error) {
        console.error('Error mulai chat:', error);
        alert('Gagal masuk ke room');
    }
}

// Set online status
async function setOnlineStatus(isOnline) {
    if (!userId || !currentRoomCode) return;
    
    try {
        const { error } = await supabaseclient
            .from('online_status_orraprriv')
            .upsert({
                user_id: userId,
                room_code: currentRoomCode,
                is_online: isOnline,
                last_activity: new Date().toISOString()
            }, {
                onConflict: 'user_id,room_code'
            });
        
        if (error) throw error;
        
        console.log('Online status diupdate:', isOnline);
        updateOnlineCount();
    } catch (error) {
        console.error('Error setting online status:', error);
    }
}

// Update activity
async function updateActivity() {
    if (!userId || !currentRoomCode) return;
    
    try {
        const { error } = await supabaseclient
            .from('online_status_orraprriv')
            .update({ last_activity: new Date().toISOString() })
            .eq('user_id', userId)
            .eq('room_code', currentRoomCode);
        
        if (error) throw error;
    } catch (error) {
        console.error('Error updating activity:', error);
    }
}

// Start activity tracking
function startActivityTracking() {
    if (activityInterval) {
        clearInterval(activityInterval);
    }
    
    activityInterval = setInterval(async () => {
        await updateActivity();
        await updateOnlineCount();
    }, 15000);
}

// Start polling untuk real-time
function startPolling() {
    // Stop polling sebelumnya jika ada
    stopPolling();
    
    console.log('Memulai polling...');
    isPollingActive = true;
    
    // Polling pertama segera
    setTimeout(checkNewMessages, 100);
    
    // Polling setiap 1 detik
    pollingInterval = setInterval(async () => {
        if (isPollingActive && currentRoomCode) {
            await checkNewMessages();
            await updateOnlineCount();
        }
    }, 1000);
}

// Stop polling
function stopPolling() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }
    isPollingActive = false;
    console.log('Polling dihentikan');
}

// Cek pesan baru
async function checkNewMessages() {
    if (!currentRoomCode || !isPollingActive) return;
    
    try {
        console.log('Mengecek pesan baru, lastMessageId:', lastMessageId);
        
        let query = supabaseclient
            .from('messages_orraprriv')
            .select('*')
            .eq('room_code', currentRoomCode)
            .order('created_at', { ascending: true });
        
        // Jika sudah ada lastMessageId, hanya ambil yang baru
        if (lastMessageId) {
            query = query.gt('id', lastMessageId);
        }
        
        const { data, error } = await query;
        
        if (error) throw error;
        
        if (data && data.length > 0) {
            console.log('Ditemukan', data.length, 'pesan baru');
            
            // Tampilkan pesan baru
            for (const message of data) {
                await tampilkanPesan(message);
                lastMessageId = message.id;
            }
            
            // Scroll ke bawah jika ada pesan baru
            if (data.length > 0) {
                setTimeout(() => {
                    pesanContainer.scrollTop = pesanContainer.scrollHeight;
                }, 100);
            }
        }
        
    } catch (error) {
        console.error('Error checking new messages:', error);
    }
}

// Load pesan pertama kali
async function loadPesan() {
    if (!currentRoomCode) return;
    
    loading.style.display = 'block';
    pesanContainer.innerHTML = '<div class="loading"><div class="spinner"></div><div>Memuat pesan...</div></div>';
    
    try {
        console.log('Memuat pesan untuk room:', currentRoomCode);
        
        const { data, error } = await supabaseclient
            .from('messages_orraprriv')
            .select('*')
            .eq('room_code', currentRoomCode)
            .order('created_at', { ascending: true })
            .limit(200);
        
        if (error) throw error;
        
        pesanContainer.innerHTML = '';
        lastMessageId = null;
        
        if (data && data.length > 0) {
            console.log('Ditemukan', data.length, 'pesan');
            
            for (const message of data) {
                await tampilkanPesan(message);
                lastMessageId = message.id;
            }
        } else {
            const emptyMsg = document.createElement('div');
            emptyMsg.className = 'pesan';
            emptyMsg.innerHTML = `
                <div class="teks" style="text-align: center; color: #888; padding: 20px;">
                    Belum ada pesan di room ini. Mulailah percakapan!
                </div>
            `;
            pesanContainer.appendChild(emptyMsg);
        }
        
        pesanContainer.scrollTop = pesanContainer.scrollHeight;
        loading.style.display = 'none';
        
    } catch (error) {
        console.error('Error loading messages:', error);
        loading.style.display = 'none';
        pesanContainer.innerHTML = `
            <div class="teks" style="text-align: center; color: #ff4444; padding: 20px;">
                Gagal memuat pesan. Coba refresh halaman.
            </div>
        `;
    }
}

// Tampilkan pesan
async function tampilkanPesan(pesan) {
    // Cek apakah pesan sudah ditampilkan
    const existingMessage = document.querySelector(`[data-message-id="${pesan.id}"]`);
    if (existingMessage) return;
    
    const div = document.createElement('div');
    div.className = 'pesan';
    div.dataset.messageId = pesan.id;
    
    // Format waktu
    const waktu = new Date(pesan.created_at);
    const waktuStr = `${waktu.getHours().toString().padStart(2, '0')}:${waktu.getMinutes().toString().padStart(2, '0')}`;
    
    let content = `
        <div class="pesan-header">
            <div class="pengguna">${pesan.username}</div>
            <div class="waktu">${waktuStr}</div>
        </div>
    `;
    
    if (pesan.content) {
        const safeContent = pesan.content
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
        content += `<div class="teks">${safeContent}</div>`;
    }
    
    if (pesan.file_url) {
        const fileType = pesan.file_type || 'application/octet-stream';
        content += `
            <div class="file-container">
                <div class="file-info">
                    <div class="file-icon">${getFileIcon(fileType)}</div>
                    <div class="file-name">${pesan.file_name || 'File'}</div>
                    <a href="${pesan.file_url}" class="download-btn" download="${pesan.file_name || 'file'}">DOWNLOAD</a>
                </div>
                ${fileType.includes('image') ? `<img src="${pesan.file_url}" style="max-width:100%; max-height:200px; margin-top:10px;" />` : ''}
                ${fileType.includes('video') ? `<video src="${pesan.file_url}" controls style="max-width:100%; max-height:200px; margin-top:10px;" />` : ''}
                ${fileType.includes('audio') ? `<audio src="${pesan.file_url}" controls style="width:100%; margin-top:10px;" />` : ''}
            </div>
        `;
    }
    
    div.innerHTML = content;
    pesanContainer.appendChild(div);
}

// Get file icon
function getFileIcon(type) {
    if (type.includes('image')) return '🖼️';
    if (type.includes('video')) return '🎥';
    if (type.includes('audio')) return '🔊';
    if (type.includes('pdf')) return '📄';
    if (type.includes('zip') || type.includes('rar')) return '📦';
    if (type.includes('word') || type.includes('document')) return '📝';
    return '📁';
}

// Kirim pesan - FIXED ERROR
async function kirimPesan(teks = '', file = null) {
    if (!teks && !file) return;
    if (!currentRoomCode || !userId || !namaUser) {
        console.error('Data tidak lengkap untuk kirim pesan');
        return;
    }
    
    try {
        let fileUrl = null;
        let fileName = null;
        let fileType = null;
        
        // Upload file jika ada
        if (file) {
            console.log('Uploading file:', file.name, file.size);
            const fileExt = file.name.split('.').pop();
            const uniqueFileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
            
            const { data: uploadData, error: uploadError } = await supabaseclient.storage
                .from('chat-files')
                .upload(uniqueFileName, file);
            
            if (uploadError) {
                console.error('Upload error:', uploadError);
                throw uploadError;
            }
            
            const { data: urlData } = supabaseclient.storage
                .from('chat-files')
                .getPublicUrl(uniqueFileName);
            
            fileUrl = urlData.publicUrl;
            fileName = file.name;
            fileType = file.type;
            
            console.log('File uploaded:', fileUrl);
        }
        
        // Simpan pesan ke database
        console.log('Menyimpan pesan ke database...');
        const { data, error } = await supabaseclient
            .from('messages_orraprriv')
            .insert([{
                room_code: currentRoomCode,
                user_id: userId,
                username: namaUser,
                content: teks,
                file_url: fileUrl,
                file_name: fileName,
                file_type: fileType
            }])
            .select()
            .single();
        
        if (error) {
            console.error('Database error:', error);
            throw error;
        }
        
        console.log('Pesan berhasil disimpan:', data.id);
        
        // Update activity
        await updateActivity();
        
        // Langsung tampilkan pesan yang dikirim
        if (data) {
            await tampilkanPesan(data);
            lastMessageId = data.id;
            pesanContainer.scrollTop = pesanContainer.scrollHeight;
        }
        
        // Clear input
        if (!file) {
            inputPesan.value = '';
            inputPesan.focus();
        }
        
        // Trigger polling untuk update pesan lain
        setTimeout(checkNewMessages, 100);
        
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Gagal mengirim pesan: ' + error.message);
    }
}

// Handle file upload
function handleFileUpload() {
    fileInput.click();
    fileInput.onchange = async function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        console.log('File dipilih:', file.name, file.size);
        
        if (file.size > 10 * 1024 * 1024) {
            alert('File terlalu besar. Maksimal 10MB');
            fileInput.value = '';
            return;
        }
        
        await kirimPesan('', file);
        fileInput.value = '';
    };
}

// Kembali ke pilihan
async function kembaliPilih() {
    if (!userId || !currentRoomCode) return;
    
    console.log('Kembali ke pilihan...');
    
    try {
        // Set offline status
        await setOnlineStatus(false);
        
        // Stop polling
        stopPolling();
        
        // Stop activity tracking
        if (activityInterval) {
            clearInterval(activityInterval);
            activityInterval = null;
        }
        
        // Reset state
        currentRoomCode = '';
        lastMessageId = null;
        
        // Update UI
        chat.style.display = 'none';
        pilih.style.display = 'flex';
        inputPesan.value = '';
        
        // Update online count
        updateOnlineCount();
        
    } catch (error) {
        console.error('Error kembali pilih:', error);
    }
}

// Ubah nama
async function ubahNama(namaBaru) {
    if (!namaBaru.trim() || !userId) return false;
    
    try {
        const { error } = await supabaseclient
            .from('users_orraprriv')
            .update({ 
                username: namaBaru,
                display_name: namaBaru 
            })
            .eq('id', userId);
        
        if (error) throw error;
        
        // Update pesan yang sudah terkirim
        const { error: updateMessagesError } = await supabaseclient
            .from('messages_orraprriv')
            .update({ username: namaBaru })
            .eq('user_id', userId);
        
        if (updateMessagesError) {
            console.warn('Could not update old messages:', updateMessagesError);
        }
        
        // Update localStorage
        const userData = {
            id: userId,
            username: namaBaru,
            display_name: namaBaru
        };
        localStorage.setItem('chat_user', JSON.stringify(userData));
        
        // Update state
        namaUser = namaBaru;
        
        return true;
    } catch (error) {
        console.error('Error updating username:', error);
        return false;
    }
}

// Setup event listeners
function setupEventListeners() {
    namaTombol.onclick = setNamaUser;
    namaInput.onkeypress = (e) => {
        if (e.key === 'Enter') setNamaUser();
    };
    
    mulai.onclick = mulaiChat;
    kembali.onclick = kembaliPilih;
    
    kirim.onclick = () => {
        const teks = inputPesan.value.trim();
        if (teks) {
            kirimPesan(teks);
        }
    };
    
    inputPesan.onkeypress = (e) => {
        if (e.key === 'Enter') {
            const teks = inputPesan.value.trim();
            if (teks) {
                kirimPesan(teks);
            }
        }
    };
    
    inputPesan.addEventListener('input', () => {
        updateActivity();
    });
    
    prevKat.onclick = () => navigasiKat(-1);
    nextKat.onclick = () => navigasiKat(1);
    prevRoom.onclick = () => navigasiRoom(-1);
    nextRoom.onclick = () => navigasiRoom(1);
    
    btnFile.onclick = handleFileUpload;
    
    btnEmoji.onclick = () => {
        emojiPicker.classList.toggle('show');
        updateActivity();
    };
    
    document.addEventListener('click', (e) => {
        if (!emojiPicker.contains(e.target) && e.target !== btnEmoji) {
            emojiPicker.classList.remove('show');
        }
    });
    
    // Edit nama
    editNamaBtn.onclick = () => {
        editNamaInput.value = namaUser;
        editNamaModal.classList.add('show');
    };
    
    closeEditModal.onclick = () => {
        editNamaModal.classList.remove('show');
    };
    
    cancelEdit.onclick = () => {
        editNamaModal.classList.remove('show');
    };
    
    saveNama.onclick = async () => {
        const namaBaru = editNamaInput.value.trim();
        if (!namaBaru) {
            alert('Masukkan nama baru');
            return;
        }
        
        if (namaBaru === namaUser) {
            editNamaModal.classList.remove('show');
            return;
        }
        
        const success = await ubahNama(namaBaru);
        if (success) {
            editNamaModal.classList.remove('show');
            alert('Nama berhasil diubah');
            await loadPesan();
        } else {
            alert('Gagal mengubah nama');
        }
    };
    
    editNamaInput.onkeypress = (e) => {
        if (e.key === 'Enter') {
            saveNama.click();
        }
    };
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            editNamaModal.classList.remove('show');
        }
    });
    
    // Update online count setiap 5 detik di layar pilihan
    setInterval(updateOnlineCount, 5000);
    
    // Debug polling status
    window.debugPolling = () => {
        console.log('Polling Status:', {
            active: isPollingActive,
            interval: pollingInterval,
            currentRoom: currentRoomCode,
            lastMessageId: lastMessageId
        });
    };
}

// Inisialisasi app saat halaman load
document.addEventListener('DOMContentLoaded', init);

// Handle page unload
window.addEventListener('beforeunload', async () => {
    if (userId && currentRoomCode) {
        try {
            await setOnlineStatus(false);
        } catch (error) {
            console.error('Error setting offline on unload:', error);
        }
    }
});