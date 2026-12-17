const esbuild = require('esbuild')
esbuild.buildSync({entryPoints:['src/main.jsx'],bundle:true,minify:true,outfile:'public/app.js',define:{'process.env.NODE_ENV':'"production"'}})
