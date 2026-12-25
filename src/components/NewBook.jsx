import React,{useState,useRef} from 'react';
import {Upload,FileText,Link,ArrowRight,BookOpen} from 'lucide-react';
import {Modal,Field} from './Modal';
import {importFile,importWebsite} from '../lib/imports';
import {STYLES,MAX_SOURCE_CHARS,newBook,uid} from '../../shared/book.mjs';
import {manualSections} from '../../shared/story-sections.mjs';
const MAX_MANUAL_CHARS=12000;
export default function NewBook({onClose,onCreate,onAdapt,onImport,onGuide,notify,initial,textProvider}){
  const [tab,setTab]=useState('file'),[text,setText]=useState(initial?.source.text||''),[name,setName]=useState(initial?.source.name||''),[url,setUrl]=useState(''),[loading,setLoading]=useState(''),[error,setError]=useState('');const fileRef=useRef();
  const [options,setOptions]=useState(initial?.options||{spreads:12,audience:'Plain language',language:'English',style:'Watercolor',mode:'Simplify the language, keep the story'});
  const setOption=(k,v)=>setOptions(o=>({...o,[k]:v}));
  async function read(file){if(!file)return;setError('');setLoading('Reading your document…');try{const data=await importFile(file,setLoading);if(data.book){await onImport(data.book);return;}setText(data.text);setName(data.name);}catch(e){setError(e.message);}finally{setLoading('');}}
  async function getWebsite(){setError('');setLoading('Reading the web page…');try{const data=await importWebsite(url);setText(data.text);setName(data.name);}catch(e){setError(e.message);}finally{setLoading('');}}
  const overManualLimit=text.length>MAX_MANUAL_CHARS;
  function manual() {
    if (overManualLimit) return;
    const book = newBook(name || 'My picture book');
    if (book.title.length > 200) {
      setError('Shorten the book title to 200 characters or fewer.');
      return;
    }

    let paragraphs;
    try {
      paragraphs = manualSections(text, Number(options.spreads));
    } catch (error) {
      setError(error.message);
      return;
    }

    book.style = options.style;
    book.audience = options.audience;
    book.language = options.language;
    book.source = { name: name || 'Pasted story', text };
    book.pages = paragraphs.map((paragraph, i) => ({
      id: uid(),
      title: i === 0 && book.title.length <= 160 ? book.title : `Chapter ${i + 1}`,
      text: paragraph,
      scene: '',
      sourceNote: 'Original text, arranged manually.',
      image: '',
      alt: ''
    }));
    onCreate(book);
  }
  return <Modal title="A story worth picturing" wide onClose={onClose}><p className="intro">Turn a long or difficult book into a fun, easy-to-read picture book.</p><button className="secondary guided-start" disabled={!!loading} onClick={onGuide}>Try a guided practice book</button><div className="tabs source-tabs" role="tablist" aria-label="Source type">{[['file',Upload,'Upload a book'],['text',FileText,'Paste text'],['url',Link,'Website']].map(([id,Icon,label])=><button key={id} role="tab" aria-selected={tab===id} className={tab===id?'active':''} onClick={()=>setTab(id)}><Icon size={17}/>{label}</button>)}</div>
    {tab==='file'&&<div className="dropzone" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();read(e.dataTransfer.files[0]);}}><BookOpen size={35}/><strong>Drop your story here</strong><span>PDF, DOCX, TXT, Markdown, source files up to 25 MB · saved projects up to 64 MB</span><button className="secondary" onClick={()=>fileRef.current.click()} disabled={!!loading}>Choose a file</button><input ref={fileRef} type="file" hidden accept=".pdf,.docx,.txt,.md,.html,.htm,.json" onChange={e=>read(e.target.files[0])}/></div>}
    {tab==='url'&&<div className="url-entry"><Field label="Public web page"><input type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://example.com/my-story"/></Field><button className="secondary" disabled={!url||!!loading} onClick={getWebsite}>Import page</button><small>Public text pages only. Pages behind logins or paywalls cannot be imported.</small></div>}
    {loading&&<p className="status-line" role="status">{loading}</p>}
    {error&&<p className="import-error" role="alert">{error}</p>}
    {(text||tab==='text')&&<><Field label="Book title"><input value={name} onChange={e=>setName(e.target.value)} placeholder="Give your story a name" maxLength={200}/></Field><Field label="Source text"><textarea className="source-text" value={text} onChange={e=>{setText(e.target.value);setError(e.target.value.length>MAX_SOURCE_CHARS?'This story exceeds 600,000 characters. Shorten it or split it into volumes.':'');}} placeholder="Paste your story, a chapter, or a whole novel…"/></Field><p className="source-count">{text.trim()?text.trim().split(/\s+/).length.toLocaleString():0} words · {text.length.toLocaleString()} characters · Start manually up to {MAX_MANUAL_CHARS.toLocaleString()} · Adapt story up to {MAX_SOURCE_CHARS.toLocaleString()}</p>
      <div role="status">{overManualLimit&&text.length<=MAX_SOURCE_CHARS&&<p className="import-error">Shorten your story to {MAX_MANUAL_CHARS.toLocaleString()} characters or fewer to start manually, or choose Adapt story.</p>}</div></>}
    <div className="options-grid"><Field label="Book length"><select value={options.spreads} onChange={e=>setOption('spreads',Number(e.target.value))}>{[4,6,8,12,16,24].map(n=><option key={n} value={n}>{n*2} pages · {n} spreads</option>)}</select></Field><Field label="Reading level"><select value={options.audience} onChange={e=>setOption('audience',e.target.value)}>{['Very easy language','Easy language','Plain language','Keep a richer vocabulary'].map(v=><option key={v}>{v}</option>)}</select></Field><Field label="Art style"><select value={options.style} onChange={e=>setOption('style',e.target.value)}>{STYLES.map(v=><option key={v}>{v}</option>)}</select></Field><Field label="Language"><input value={options.language} maxLength={50} onChange={e=>setOption('language',e.target.value)}/></Field></div><Field label="Adaptation"><select value={options.mode} onChange={e=>setOption('mode',e.target.value)}><option>Simplify the language, keep the story</option><option>Keep more of the original wording</option><option>Keep a lyrical, read-aloud rhythm</option></select></Field>
    <small className="rights-note">Use stories you own, have permission to adapt, or that are in the public domain. {textProvider==='visitor'?'Adapt story sends this source to OpenAI using your API key and can incur charges. Hosted text accepts up to 600,000 characters and 900,000 UTF-8 bytes.':'Text is processed on this device when you choose Adapt story.'}</small><div className="modal-actions"><button className="secondary" disabled={!!loading||overManualLimit} onClick={manual}>Start manually</button><button className="primary" disabled={text.trim().length<40||text.length>MAX_SOURCE_CHARS||!!loading} onClick={()=>onAdapt({name:name||'My story',text},options)}>Adapt story <ArrowRight size={17}/></button></div></Modal>;
}
