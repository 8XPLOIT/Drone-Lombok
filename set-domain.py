#!/usr/bin/env python3
# Pakai: python3 set-domain.py domainanda.com
import sys,re
d=sys.argv[1].replace("https://","").strip("/");u=f"https://{d}/"
tags=f'<!--domain--><link rel="canonical" href="{u}"><meta property="og:url" content="{u}"><meta property="og:image" content="{u}assets/img/og-image.jpg"><!--/domain-->'
h=open("index.html",encoding="utf-8").read()
open("index.html","w",encoding="utf-8").write(re.sub(r"<!--domain-->.*?<!--/domain-->",lambda m:tags,h,flags=re.S))
if "github.io" not in d: open("CNAME","w").write(d+"\n")
open("robots.txt","w").write(f"User-agent: *\nAllow: /\nSitemap: {u}sitemap.xml\n")
open("sitemap.xml","w").write(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{u}</loc></url></urlset>')
