import fs from 'node:fs'

const read = (file) => fs.readFileSync('src/' + file, 'utf8')
const inlineImage = (file) => 'data:image/webp;base64,' + fs.readFileSync('src/' + file).toString('base64')
const inlineStyle = (_, css) => '<style>' + css + '</style>'

// The same structure and order drive the offline stream, the web page, QA and film cameras.
export function renderPage({ game, image = inlineImage, style = inlineStyle }) {
  const picture =
    '<picture><source media="(min-aspect-ratio: 11/5)" srcset="' +
    image('start-cinema.webp') +
    '"><source media="(max-aspect-ratio: 4/5)" srcset="' +
    image('start-narrow.webp') +
    '"><img alt="" draggable="false" fetchpriority="high" src="' +
    image('start-wide.webp') +
    '"></picture>'
  const page = read('screen.html')
    .replace('<!--start-photo-->', () => picture)
    .replace('<style>/*css*/</style>', () => style('game.css', read('town.css')))
    .replace('<!--menus-->', '')
    .replace('/*start*/', () => read('start.js'))
    .replace('/*game*/', () => game.replace(/<\/script/gi, '<\\/script'))
  const license = (name) => fs.readFileSync('node_modules/' + name + '/LICENSE', 'utf8')
  return (
    page +
    '\n<!--\n' +
    fs.readFileSync(new URL('../LICENSE', import.meta.url), 'utf8') +
    '\nMap data © OpenStreetMap contributors, ODbL 1.0. https://www.openstreetmap.org/copyright\n' +
    'Source and credits: https://github.com/denghf/university-town-map\n\nThree.js\n' +
    license('three') +
    '\nKontra.js\n' +
    license('kontra') +
    '\nBasis Universal\n' +
    fs.readFileSync('BASIS-LICENSE.txt', 'utf8') +
    '\n-->'
  )
}
