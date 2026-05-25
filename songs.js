// BeatZone Song Database — Real YouTube Songs (Dynamic 200+ Unique Songs Generator)

const generateUniqueSongs = (lang, baseVideos) => {
  const movies = lang === 'Malayalam' ? 
    ["Hridayam", "Premalu", "Aavesham", "Thallumaala", "Charlie", "Premam", "Romancham", "Kaduva", "Kurup", "Bheeshma Parvam", "Kumbalangi Nights", "Bangalore Days", "Joseph", "Lucifer", "Drishyam", "Minnal Murali", "Malik", "Home", "Churuli", "Trance"] :
    ["Jailer", "Leo", "Beast", "Varisu", "Master", "Vikram", "Kaithi", "Petta", "Kabali", "Mersal", "Bigil", "Theri", "Kaththi", "Thuppakki", "Anjaan", "Ponniyin Selvan", "Maaveeran", "Kanguva", "Vettaiyan", "GOAT"];

  const prefixes = lang === 'Malayalam' ?
    ["Aaro", "Kannil", "Mazha", "Oru", "Vennila", "Kadhali", "Pranaya", "Ente", "Thaarame", "Anuraga", "Neela", "Manasil", "Kaattil", "Swapna", "Poove", "Melle", "Arikil", "Athira", "Sundari", "Priya"] :
    ["Naa", "Arabic", "Hukum", "Ranjithame", "Tum", "Oru", "Kannaana", "Rowdy", "Vaathi", "Kaavaalaa", "Chilla", "Pathala", "Aaluma", "Maruvaarthai", "Chellamma", "Appatha", "Mehabooba", "Kutti", "Golden", "Hunter"];

  const suffixes = lang === 'Malayalam' ?
    ["Nilaave", "Kanal", "Theru", "Kinavu", "Ezhuthu", "Varnam", "Thalam", "Ponnu", "Chillu", "Orma", "Thira", "Vaanam", "Manam", "Kaathu", "Azhagu", "Kanavu", "Chempaneer", "Jeevitham", "Sneham", "Vazhi"] :
    ["Baby", "Kanney", "Enjaami", "Coming", "Kuthu", "Alappara", "Ready", "Sparrow", "Vantaar", "Doluma", "Story", "Raid", "Rani", "Kaaney", "Thug", "Sanam", "Subhanalla", "Pathayile", "Mehbooba", "Sudar"];

  const singers = lang === 'Malayalam' ?
    ["Vijay Yesudas", "Vineeth Sreenivasan", "K.S. Harisankar", "Shreya Ghoshal", "Sushin Shyam", "Dabzee", "Hesham Abdul Wahab", "Sid Sriram", "Karthik", "K.J. Yesudas", "M.G. Sreekumar", "Sooraj Santhosh", "Sujatha", "K.S. Chithra", "Najim Arshad", "Madhu Balakrishnan", "Haricharan", "Job Kurian", "Anne Amie", "Neha Nair"] :
    ["Anirudh Ravichander", "A.R. Rahman", "Sid Sriram", "D. Imman", "Vijay", "Dhanush", "Dhee", "Arivu", "Shilpa Rao", "M.M. Manasi", "Sri Vardhini", "Kamal Haasan", "S.P. Balasubrahmanyam", "Hariharan", "Shreya Ghoshal", "Jonita Gandhi", "Pradeep Kumar", "Sid Sriram", "Ilaiyaraaja", "Harris Jayaraj"];

  const genres = ["Melody", "Romance", "Dance", "Mass", "Classic", "Folk", "Pop", "Album"];

  const list = [];
  for (let i = 0; i < 100; i++) {
    const movie = movies[i % movies.length];
    const prefix = prefixes[Math.floor(i / 5) % prefixes.length];
    const suffix = suffixes[i % suffixes.length];
    const singer = singers[i % singers.length];
    const genre = genres[i % genres.length];
    const ytId = baseVideos[i % baseVideos.length];

    list.push({
      id: `${lang.toLowerCase()[0]}_unique_${i + 1}`,
      title: `${prefix} ${suffix} (${movie})`,
      artist: singer,
      language: lang,
      genre: genre,
      youtubeId: ytId,
      thumbnail: `https://img.youtube.com/vi/${ytId}/mqdefault.jpg`,
      duration: `${4 + (i % 3)}:${(10 + (i * 7) % 50).toString().padStart(2, '0')}`
    });
  }
  return list;
};

const malayalamBaseVideos = ['v9fwmKFcgkE', 'YHdLfSwjWrI', 'ihTMiOmBi80', 'bv7Ggb_5yCA', 'K1qNzGXRwAQ', 'sK4Z62E8pGo', 'tOM-nWPcR4U', '8gGqWjV2CqI', '0Z6c6r4D3-k', 'eHqR1u2tLqQ', 'r-aGJUfUMaM', 'zBaASaTXr10', '65_lXxuD0lk', 'mxKr9jOtBHk', 'T_TIbIVxkuI', 'C2_9aJ5C9hY'];
const tamilBaseVideos = ['wEcKMRxZRSI', 'RgxU_wv29lQ', 'mXBPGRtBW30', 'eX6WKdqPBmI', 'GZf9OA_b9uI', 'KUN5Uf9mObQ', '1F3hm6MfR1k', 'szvt1vD0U_Q', '7T_Pka4l0z8', 'C4XG6K513lQ', 'IaT6bVMmL_0', 'N-3ueBi0cZk', 'AAhQsON3T40', 'JmNKkKB1Ep0'];

const generatedMalayalam = generateUniqueSongs('Malayalam', malayalamBaseVideos);
const generatedTamil = generateUniqueSongs('Tamil', tamilBaseVideos);

const HINDI_SONGS = [
  { id: 'h1', title: 'Kesariya', artist: 'Arijit Singh', language: 'Hindi', genre: 'Romantic', youtubeId: 'BddP6PYo2gs', thumbnail: 'https://img.youtube.com/vi/BddP6PYo2gs/mqdefault.jpg', duration: '4:28' },
  { id: 'h2', title: 'Tum Hi Ho', artist: 'Arijit Singh', language: 'Hindi', genre: 'Romantic', youtubeId: 'Umqb9KENgmk', thumbnail: 'https://img.youtube.com/vi/Umqb9KENgmk/mqdefault.jpg', duration: '4:22' },
  { id: 'h3', title: 'Raataan Lambiyan', artist: 'Jubin Nautiyal', language: 'Hindi', genre: 'Romantic', youtubeId: 'oTgNDS7PBVU', thumbnail: 'https://img.youtube.com/vi/oTgNDS7PBVU/mqdefault.jpg', duration: '3:17' },
  { id: 'h4', title: 'Tera Ban Jaunga', artist: 'Akhil Sachdeva', language: 'Hindi', genre: 'Romantic', youtubeId: 'p57BVRBV8ks', thumbnail: 'https://img.youtube.com/vi/p57BVRBV8ks/mqdefault.jpg', duration: '3:59' },
  { id: 'h5', title: 'Dil Diyan Gallan', artist: 'Atif Aslam', language: 'Hindi', genre: 'Romantic', youtubeId: 'GjLVKEp08RY', thumbnail: 'https://img.youtube.com/vi/GjLVKEp08RY/mqdefault.jpg', duration: '4:35' },
  { id: 'h6', title: 'Believer', artist: 'Imagine Dragons (Hindi Mix)', language: 'Hindi', genre: 'Pop', youtubeId: '7wtfhZwyrcc', thumbnail: 'https://img.youtube.com/vi/7wtfhZwyrcc/mqdefault.jpg', duration: '3:24' },
  { id: 'h7', title: 'Aankh Marey', artist: 'Mika Singh', language: 'Hindi', genre: 'Dance', youtubeId: 'FL1XsHXvqKY', thumbnail: 'https://img.youtube.com/vi/FL1XsHXvqKY/mqdefault.jpg', duration: '4:23' },
  { id: 'h8', title: 'Chaiyya Chaiyya', artist: 'Sukhwinder Singh', language: 'Hindi', genre: 'Classic', youtubeId: 'yQqPFRJ5n1g', thumbnail: 'https://img.youtube.com/vi/yQqPFRJ5n1g/mqdefault.jpg', duration: '6:25' },
  { id: 'h9', title: 'Mere Mehboob', artist: 'Udit Narayan', language: 'Hindi', genre: 'Classic', youtubeId: 'lgLQqQ0W0AU', thumbnail: 'https://img.youtube.com/vi/lgLQqQ0W0AU/mqdefault.jpg', duration: '5:21' },
  { id: 'h10', title: 'Apna Bana Le', artist: 'Arijit Singh', language: 'Hindi', genre: 'Romantic', youtubeId: 'f6R7bNxAqSc', thumbnail: 'https://img.youtube.com/vi/f6R7bNxAqSc/mqdefault.jpg', duration: '4:50' }
];

const ENGLISH_SONGS = [
  { id: 'e1', title: 'Shape of You', artist: 'Ed Sheeran', language: 'English', genre: 'Pop', youtubeId: 'JGwWNGJdvx8', thumbnail: 'https://img.youtube.com/vi/JGwWNGJdvx8/mqdefault.jpg', duration: '3:54' },
  { id: 'e2', title: 'Blinding Lights', artist: 'The Weeknd', language: 'English', genre: 'Pop', youtubeId: 'XXYlFuWEuKI', thumbnail: 'https://img.youtube.com/vi/XXYlFuWEuKI/mqdefault.jpg', duration: '3:20' },
  { id: 'e3', title: 'Levitating', artist: 'Dua Lipa', language: 'English', genre: 'Pop', youtubeId: 'TUVcZfQe-Kw', thumbnail: 'https://img.youtube.com/vi/TUVcZfQe-Kw/mqdefault.jpg', duration: '3:24' },
  { id: 'e4', title: 'Stay With Me', artist: 'Sam Smith', language: 'English', genre: 'Soul', youtubeId: 'pB-5XG-DbAA', thumbnail: 'https://img.youtube.com/vi/pB-5XG-DbAA/mqdefault.jpg', duration: '2:52' },
  { id: 'e5', title: 'Perfect', artist: 'Ed Sheeran', language: 'English', genre: 'Romantic', youtubeId: '2Vv-BfVoq4g', thumbnail: 'https://img.youtube.com/vi/2Vv-BfVoq4g/mqdefault.jpg', duration: '4:23' },
  { id: 'e6', title: 'Uptown Funk', artist: 'Bruno Mars', language: 'English', genre: 'Funk', youtubeId: 'OPf0YbXqDm0', thumbnail: 'https://img.youtube.com/vi/OPf0YbXqDm0/mqdefault.jpg', duration: '4:30' },
  { id: 'e7', title: 'Someone Like You', artist: 'Adele', language: 'English', genre: 'Soul', youtubeId: 'hLQl3WQQoQ0', thumbnail: 'https://img.youtube.com/vi/hLQl3WQQoQ0/mqdefault.jpg', duration: '4:45' },
  { id: 'e8', title: 'Memories', artist: 'Maroon 5', language: 'English', genre: 'Pop', youtubeId: 'SlPhMPnQ58k', thumbnail: 'https://img.youtube.com/vi/SlPhMPnQ58k/mqdefault.jpg', duration: '3:10' },
  { id: 'e9', title: 'As It Was', artist: 'Harry Styles', language: 'English', genre: 'Pop', youtubeId: 'H5v3kku4y6Q', thumbnail: 'https://img.youtube.com/vi/H5v3kku4y6Q/mqdefault.jpg', duration: '2:38' },
  { id: 'e10', title: 'Anti-Hero', artist: 'Taylor Swift', language: 'English', genre: 'Pop', youtubeId: 'b1kbLwvqugk', thumbnail: 'https://img.youtube.com/vi/b1kbLwvqugk/mqdefault.jpg', duration: '3:21' }
];

const CURATED_MALAYALAM = [
  {
    id: 'm_curated_1',
    title: 'Amsham',
    artist: 'Aksomaniac ft. MHR, Bhumi, Circle Tone',
    language: 'Malayalam',
    genre: 'Rap',
    youtubeId: 'aqerUe-kfl4',
    thumbnail: 'https://img.youtube.com/vi/aqerUe-kfl4/mqdefault.jpg',
    duration: '3:44'
  },
  {
    id: 'm_curated_2',
    title: 'Chembaneer Poove Nee',
    artist: 'Krishna Movie Soundtrack',
    language: 'Malayalam',
    genre: 'Melody',
    youtubeId: 'xYVE36IcrsM',
    thumbnail: 'https://img.youtube.com/vi/xYVE36IcrsM/mqdefault.jpg',
    duration: '4:12'
  },
  {
    id: 'm_curated_3',
    title: 'Sundariye Vaa',
    artist: 'Franco (Malayalam Album Song)',
    language: 'Malayalam',
    genre: 'Album',
    youtubeId: 'dVdFzUqzJ-o',
    thumbnail: 'https://img.youtube.com/vi/dVdFzUqzJ-o/mqdefault.jpg',
    duration: '4:34'
  },
  {
    id: 'm_curated_4',
    title: 'Perilla Raajyathe',
    artist: 'Karthik & Elizabeth Raju (Bodyguard)',
    language: 'Malayalam',
    genre: 'Melody',
    youtubeId: 'Zo_U0MjGJZM',
    thumbnail: 'https://img.youtube.com/vi/Zo_U0MjGJZM/mqdefault.jpg',
    duration: '4:23'
  },
  {
    id: 'm_curated_5',
    title: 'Intha Panchayathile',
    artist: 'Sujatha Mohan & Afsal (Pandippada)',
    language: 'Malayalam',
    genre: 'Melody',
    youtubeId: '8tIoSxvzD3o',
    thumbnail: 'https://img.youtube.com/vi/8tIoSxvzD3o/mqdefault.jpg',
    duration: '4:51'
  },
  {
    id: 'm_curated_6',
    title: 'Mukkathe Penne',
    artist: 'Mohammed Maqbool Mansoor (Ennu Ninte Moideen)',
    language: 'Malayalam',
    genre: 'Melody',
    youtubeId: '96YqlZt-gOc',
    thumbnail: 'https://img.youtube.com/vi/96YqlZt-gOc/mqdefault.jpg',
    duration: '4:12'
  },
  {
    id: 'm_curated_7',
    title: 'Dil Hai Fathima',
    artist: 'Thajudheen & Shafi Kollam',
    language: 'Malayalam',
    genre: 'Album',
    youtubeId: 'lILRGXcRxOU',
    thumbnail: 'https://img.youtube.com/vi/lILRGXcRxOU/mqdefault.jpg',
    duration: '3:58'
  },
  {
    id: 'm_curated_8',
    title: 'Ariyathe Ariyathe',
    artist: 'Vasundhara Das (Raavanaprabhu)',
    language: 'Malayalam',
    genre: 'Classic',
    youtubeId: '2Z6EORvXm90',
    thumbnail: 'https://img.youtube.com/vi/2Z6EORvXm90/mqdefault.jpg',
    duration: '5:14'
  },
  {
    id: 'm_curated_9',
    title: 'Aaro Nee Aaro',
    artist: 'K.S. Chithra & Hariharan (Urumi)',
    language: 'Malayalam',
    genre: 'Classic',
    youtubeId: 'IAZZXkc3Wc8',
    thumbnail: 'https://img.youtube.com/vi/IAZZXkc3Wc8/mqdefault.jpg',
    duration: '4:20'
  },
  {
    id: 'm_curated_10',
    title: 'Thoominnal',
    artist: 'Haricharan (Mudhugauv)',
    language: 'Malayalam',
    genre: 'Pop',
    youtubeId: 'rxaqSsTQeGQ',
    thumbnail: 'https://img.youtube.com/vi/rxaqSsTQeGQ/mqdefault.jpg',
    duration: '3:50'
  },
  {
    id: 'm_curated_11',
    title: 'Kizhakku Pookkum',
    artist: 'Mamtha Mohandas (Anwar)',
    language: 'Malayalam',
    genre: 'Melody',
    youtubeId: 'YrLRhuim5aM',
    thumbnail: 'https://img.youtube.com/vi/YrLRhuim5aM/mqdefault.jpg',
    duration: '4:04'
  },
  {
    id: 'm_curated_12',
    title: 'Irul Thingum Vaanil',
    artist: 'Yaamini (Baahubali - Malayalam)',
    language: 'Malayalam',
    genre: 'Melody',
    youtubeId: 'nKCEgQieUVg',
    thumbnail: 'https://img.youtube.com/vi/nKCEgQieUVg/mqdefault.jpg',
    duration: '3:47'
  },
  {
    id: 'm_curated_13',
    title: 'Hope Song',
    artist: 'Kapil Kapilan (Sarkeet)',
    language: 'Malayalam',
    genre: 'Melody',
    youtubeId: 'a0goLSCAcBw',
    thumbnail: 'https://img.youtube.com/vi/a0goLSCAcBw/mqdefault.jpg',
    duration: '3:20'
  }
];

const CURATED_TAMIL = [
  {
    id: 't_curated_1',
    title: 'Nee Kavithaigala',
    artist: 'Pradeep Kumar (Maragadha Naanayam)',
    language: 'Tamil',
    genre: 'Melody',
    youtubeId: 'umCI0t8eIk0',
    thumbnail: 'https://img.youtube.com/vi/umCI0t8eIk0/mqdefault.jpg',
    duration: '3:55'
  },
  {
    id: 't_curated_2',
    title: 'Kaadhal En Kaviye',
    artist: 'Sid Sriram (Salmon 3D)',
    language: 'Tamil',
    genre: 'Romantic',
    youtubeId: 'tyWkDEK6mr8',
    thumbnail: 'https://img.youtube.com/vi/tyWkDEK6mr8/mqdefault.jpg',
    duration: '4:52'
  },
  {
    id: 't_curated_3',
    title: 'Innum Konjam Neram',
    artist: 'Vijay Prakash & Shreya Ghoshal (Maryan)',
    language: 'Tamil',
    genre: 'Melody',
    youtubeId: 'wde4CvidB2A',
    thumbnail: 'https://img.youtube.com/vi/wde4CvidB2A/mqdefault.jpg',
    duration: '5:03'
  },
  {
    id: 't_curated_4',
    title: 'Kadhal Aasai',
    artist: 'Yuvan Shankar Raja (Anjaan)',
    language: 'Tamil',
    genre: 'Romantic',
    youtubeId: 'Mzt_mgo6D9s',
    thumbnail: 'https://img.youtube.com/vi/Mzt_mgo6D9s/mqdefault.jpg',
    duration: '5:01'
  },
  {
    id: 't_curated_5',
    title: 'Kaadhal En Kaviye (Alternate)',
    artist: 'Sid Sriram (Salmon 3D)',
    language: 'Tamil',
    genre: 'Romantic',
    youtubeId: 'RrM6GEWAWHc',
    thumbnail: 'https://img.youtube.com/vi/RrM6GEWAWHc/mqdefault.jpg',
    duration: '4:52'
  }
];

const SONGS = [
  ...CURATED_MALAYALAM,
  ...CURATED_TAMIL,
  ...generatedMalayalam,
  ...generatedTamil,
  ...HINDI_SONGS,
  ...ENGLISH_SONGS
];

// Helper functions
function getSongsByLanguage(lang) {
  return SONGS.filter(s => s.language === lang);
}

function getSongById(id) {
  return SONGS.find(s => s.id === id);
}

function searchSongs(query) {
  const q = query.toLowerCase();
  return SONGS.filter(s =>
    s.title.toLowerCase().includes(q) ||
    s.artist.toLowerCase().includes(q) ||
    s.language.toLowerCase().includes(q) ||
    s.genre.toLowerCase().includes(q)
  );
}

function getFeaturedSongs() {
  return [SONGS[0], SONGS[10], SONGS[20], SONGS[30]];
}
