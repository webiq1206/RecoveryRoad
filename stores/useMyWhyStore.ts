import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

export const MY_WHY_KEY = 'recovery:my-why:v1';
export const MY_WHY_PHOTO_PREFIX = 'recovery:my-why:photo:';
export const MY_WHY_LABEL = 'My Why - Motivation';
export type WhyReminder = { id: string; text?: string; photo?: boolean };
type Data = { entries: WhyReminder[]; pinned?: string; rotate: boolean; hidePhoto: boolean; invited: boolean };
const empty: Data = { entries: [], rotate: false, hidePhoto: false, invited: false };
let generation = 0;
let queue = Promise.resolve();
let loading: Promise<void> | undefined;
export const useMyWhy = create<{data:Data;ready:boolean}>(()=>({data:empty,ready:false}));
export function loadMyWhy() {
  if (useMyWhy.getState().ready) return Promise.resolve();
  if (loading) return loading;
  const epoch=generation;
  loading=AsyncStorage.getItem(MY_WHY_KEY).then(raw=>{
    if(epoch!==generation)return;
    const saved=raw?JSON.parse(raw) as Data:empty;
    if(!Array.isArray(saved.entries))throw new Error('Invalid reminder data');
    useMyWhy.setState({data:{...empty,...saved},ready:true});
  }).finally(()=>{if(epoch===generation)loading=undefined;});
  return loading;
}
export function updateMyWhy(change:(data:Data)=>Data, photo?: {id:string;data:string}, removePhoto?:string) {
  const epoch=generation;
  const work=queue.then(async()=>{
    if(epoch!==generation)return;
    await loadMyWhy();
    if(epoch!==generation)return;
    const data=change(useMyWhy.getState().data);
    if (photo) await AsyncStorage.setItem(MY_WHY_PHOTO_PREFIX+photo.id,photo.data);
    try { await AsyncStorage.setItem(MY_WHY_KEY,JSON.stringify(data)); }
    catch(e) { if(photo) await AsyncStorage.removeItem(MY_WHY_PHOTO_PREFIX+photo.id).catch(()=>{}); throw e; }
    if(epoch===generation)useMyWhy.setState({data});
    if(removePhoto)await AsyncStorage.removeItem(MY_WHY_PHOTO_PREFIX+removePhoto);
  });
  queue=work.catch(()=>{});
  return work;
}
export async function clearMyWhy() {
  generation++; loading=undefined; await queue;
  const keys=(await AsyncStorage.getAllKeys()).filter(key=>key.startsWith(MY_WHY_PHOTO_PREFIX)||key===MY_WHY_KEY);
  if(keys.length)await AsyncStorage.multiRemove(keys);
  useMyWhy.setState({data:empty,ready:true});
}
export function selectMyWhy(data:Data, day:string, onToday:boolean) {
  const pinned=data.entries.find(x=>x.id===data.pinned);
  if(!onToday || !data.rotate) return pinned??data.entries[0];
  const index=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
  return data.entries.length?data.entries[((index%data.entries.length)+data.entries.length)%data.entries.length]:undefined;
}
