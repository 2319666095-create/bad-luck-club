const ccBy='https://creativecommons.org/licenses/by/4.0/';
const cc0='https://creativecommons.org/publicdomain/zero/1.0/';
const music=(title,isrc,changes='Edited for game playback.')=>({
 title,creator:'Kevin MacLeod (incompetech.com)',url:'https://incompetech.com/music/royalty-free/index.html?isrc='+isrc,
 license:'CC BY 4.0',licenseUrl:ccBy,changes
});
const ambient=(title,creator,file,zero=false)=>({
 title,creator,url:'https://commons.wikimedia.org/wiki/File:'+file,
 license:zero?'CC0 1.0':'Public domain (author dedication)',licenseUrl:zero?cc0:null,changes:'Edited ambience excerpt.'
});
const pack=(title,id)=>({
 title,creator:'Kenney',url:'https://kenney.nl/assets/'+id,
 license:'CC0 1.0',licenseUrl:cc0,changes:'Selected clips edited for game playback.'
});
export const AUDIO_CREDITS=[
 music('Windswept','USUAN1100757','Existing edited excerpt.'),
 {title:'Adventure calls',creator:'VitMatNotes',
  url:'https://pixabay.com/music/build-up-scenes-adventure-calls-211199/',
  license:'Pixabay Content License',licenseUrl:'https://pixabay.com/service/license-summary/',changes:''},
 {title:'Jungle encounter battle',creator:'Heitaro Ashibe',
  url:'https://opentracks.com/en/bgm/detail/19450/',
  license:'OpenTracks Audio Source Usage License',licenseUrl:'https://opentracks.com/en/help/articles/license/',changes:''},
 music('Folk Round','USUAN1100357'),music('Reign Supreme','USUAN1400027'),
 ambient('Forest ambience','nille','20090610_0_ambience.ogg'),
 ambient('Rain','ジダネ','Rain.ogg'),
 ambient('Water flowing strem','BhotaRohit','Water_flowing_strem.webm',true),
 ambient('Howling wind','Tvabutzku1234','Howling_wind.ogg',true),
 pack('RPG Audio','rpg-audio'),pack('Impact Sounds','impact-sounds'),
 pack('Interface Sounds','interface-sounds'),pack('Music Jingles','music-jingles')
];
