---
title: What not to Forget when Improving Load Performance of Your Symfony Website
date: '2018-05-18 19:51:11+00:00'
author: Tim Bernhard
slug: what-not-to-forget-when-improving-load-performance-symfony
draft: true
categories:
  - PHP
  - Symfony
  - Performance
translationKey: 2018-05-29-what-not-to-forget-when-improving-load-symfony
---

* Do not compress HTML, only JS & CSS
* As your application is PHP anyway, add the 'defer' atrribute to all JavaScripts possible
* Even though you are using Doctrine, you have to remember to add indices to your database columns
