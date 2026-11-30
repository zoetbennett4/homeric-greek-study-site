const destination='https://zoetbennett4.github.io/sanskrit/';
const pages=['sandhi','paradigms','roots','compounds','nala'];
const requested=location.hash.slice(1);
const page=pages.includes(requested)?requested:'sandhi';
const target=destination+'#'+page;
document.querySelector('#destination').href=target;
location.replace(target);
