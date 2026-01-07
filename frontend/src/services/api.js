import axios from 'axios';

const api = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:4000/api' });

let token = null;
const setToken = (t)=>{ token = t; if(t) api.defaults.headers.common['Authorization'] = `Bearer ${t}`; else delete api.defaults.headers.common['Authorization']; };

export default {
  setToken,
  signup: (data)=> api.post('/auth/signup', data).then(r=>r.data),
  login: (data)=> api.post('/auth/login', data).then(r=>r.data),
  upload: (formData)=> api.post('/docs/upload', formData, {headers:{'Content-Type':'multipart/form-data'}}).then(r=>r.data),
  listDocs: ()=> api.get('/docs/list').then(r=>r.data),
  deleteDoc: (id)=> api.delete(`/docs/${id}`).then(r=>r.data),
  ask: (q)=> api.post('/qa', {question:q}).then(r=>r.data),
  history: ()=> api.get('/history').then(r=>r.data)
};
