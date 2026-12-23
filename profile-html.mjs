// Shared metadata and in-page navigation for both static directories.
export function profileHTML(html,path,name){
 const url='https://shahzer7.github.io/navora/'+path+'/';
 const schema=JSON.stringify({'@context':'https://schema.org','@type':'CollegeOrUniversity',name,url}).replaceAll('<','\\u003c');
 const sections=[];
 const themed=html.includes('<body>')?html.replace('<body>', '<body class="profile-page">'):html.replace('<main', '<body class="profile-page"><main');
 return themed.replace('<main', '<link rel="stylesheet" href="../../neutral.css?v=1"><link rel="stylesheet" href="../../design-polish.css?v=2"><main').replace('</title>',`</title><link rel="canonical" href="${url}"><script type="application/ld+json">${schema}</script>`)
  .replace(/<h2>([^<]+)<\/h2>/g,(_,title)=>{
   const id='section-'+(sections.length+1);
   sections.push(`<a href="#${id}">${title}</a>`);
   return `<h2 id="${id}">${title}</h2>`;
  })
  .replace('</h1>',()=>`</h1><div class="section-links" role="navigation" aria-label="On this page">${sections.join('')}</div>`);
}
