async function request(path, method='GET', body) {
  const response = await fetch('/api/'+path, {method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  if (response.status===204) return
  const result = await response.json()
  if (!response.ok) throw Error(result.error)
  return result
}
export async function load() {
  const [photos,trips,places,categories,stats] = await Promise.all(['photos','trips','places','categories','stats'].map(path=>request(path)))
  return {photos,trips,places,categories,stats}
}
export const save = (table,id,data) => request(table+(id?'/'+id:''),id?'PUT':'POST',data)
export const remove = (table,id) => request(table+'/'+id,'DELETE')
