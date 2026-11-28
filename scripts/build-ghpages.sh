#!/usr/bin/env bash
# Construit le site statique pour GitHub Pages (servi sous /rfanekena/) dans ./ghp
set -e
rm -rf ghp && mkdir ghp
cp -r public/. ghp/ && rm -rf ghp/__grok
cp public/index.html ghp/index.html
sed -i -e "s#\([(\"'\` =]\)/media/#\1media/#g" -e "s#\([(\"'\` =]\)/fonts/#\1fonts/#g" -e 's#href="/favicon.svg"#href="favicon.svg"#' ghp/index.html
touch ghp/.nojekyll
