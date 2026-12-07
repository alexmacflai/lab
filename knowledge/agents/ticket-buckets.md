---
kind: instruction
description: How bucket issues group lab tickets by prototype, and how tickets stay linked as prototypes start, change or are dropped.
---

# Ticket buckets

A bucket is a parent issue that collects the work for one prototype. Every other ticket sits under a bucket, directly or under another ticket. [Tickets](tickets.md) covers writing them.

## Buckets

- Give each prototype one bucket: a native Feature issue named as the index names the piece, such as "Second impression". Keep buckets open and off the board; remove one if the board adds it automatically.
- Create the bucket with the first ticket for a new prototype, even when it is only an idea. Its body holds the concept in a few lines and, once built, links to `prototypes/<name>/README.md`. Do not repeat the README in the bucket.
- Use the Lab bucket for work on the lab itself: the index, `knowledge/`, skills, tools and anything shared by every piece.
- Use the Misc bucket for tickets with no clear home.
- Give children the type of their own work. Nest the pieces of a child that grows under it.

## Linking

- When creating or defining a ticket, link it to the closest bucket, or Misc. Link and report; do not ask.
- When three or more related tickets sit in Misc, propose a new bucket to the user.

## Changing buckets

- Rename a bucket when its prototype is renamed.
- When a new prototype idea is dropped, close its bucket and open children as not planned, with a short reason.
- When two ideas merge into one piece, move the children to the remaining bucket and close the other as not planned with a link to it.
