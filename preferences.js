const favoritesKey='caeracons.saved'

function readList(key,maxLength){
  try{
    const raw=localStorage.getItem(key)
    if(!raw||raw.length>maxLength)return []
    const items=JSON.parse(raw)
    return Array.isArray(items)?items:[]
  }catch{return []}
}

export function loadFavorites(ids){
  const known=new Set(ids)
  return new Set(readList(favoritesKey,512000).filter(id=>known.has(id)))
}

export function saveFavorites(ids){
  try{localStorage.setItem(favoritesKey,JSON.stringify([...ids]))}
  catch{/* Keep session favorites when storage is unavailable. */}
}

export const paletteKey='caeracons.palettes'
export const isHex=value=>typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)
export function loadPairs(){
  const pairs=new Map()
  for(const item of readList(paletteKey,128000)){
    if(Array.isArray(item)&&item.length===2&&item.every(isHex)){
      pairs.set(item.join('').toLowerCase(),item)
    }
  }
  return [...pairs.values()]
}
