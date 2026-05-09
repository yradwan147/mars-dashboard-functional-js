/* ============================================================================
 *  Mars Dashboard — Express middleman to the NASA API
 *  ----------------------------------------------------------------------------
 *  Serves the static frontend and proxies two endpoints to the NASA API:
 *
 *    GET /apod                       Astronomy Picture of the Day (kept from
 *                                    the starter so the front page can show
 *                                    the daily image as a hero).
 *    GET /rover/:name                Rover manifest (launch date, landing
 *                                    date, status, max_sol/max_date) PLUS
 *                                    the latest photos (sol == max_sol).
 *                                    `name` is one of curiosity / opportunity
 *                                    / spirit (case-insensitive).
 *
 *  The .env file must define API_KEY (or DEMO_KEY is used as a fallback).
 *  ========================================================================= */
require('dotenv').config()
const express = require('express')
const bodyParser = require('body-parser')
const fetch = require('node-fetch')
const path = require('path')

const app = express()
const port = 3000
const API_KEY = process.env.API_KEY || 'DEMO_KEY'
const ROVERS = ['curiosity', 'opportunity', 'spirit']

app.use(bodyParser.urlencoded({ extended: false }))
app.use(bodyParser.json())
app.use('/', express.static(path.join(__dirname, '../public')))


// ---------------------------------------------------------------------------
// Astronomy Picture of the Day (kept from the starter)
// ---------------------------------------------------------------------------
app.get('/apod', async (_req, res) => {
    try {
        const data = await fetch(
            `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}`
        ).then(r => r.json())
        res.send({ image: data })
    } catch (err) {
        console.error('APOD error:', err)
        res.status(502).send({ error: String(err) })
    }
})


// ---------------------------------------------------------------------------
// Rover manifest + latest photos
// ---------------------------------------------------------------------------
app.get('/rover/:name', async (req, res) => {
    const name = String(req.params.name || '').toLowerCase()
    if (!ROVERS.includes(name)) {
        return res.status(400).send({ error: `unknown rover: ${name}` })
    }
    try {
        // Step 1 — manifest gives us launch/landing/status + max_sol.
        const manifestUrl =
            `https://api.nasa.gov/mars-photos/api/v1/manifests/${name}` +
            `?api_key=${API_KEY}`
        const manifest = (await fetch(manifestUrl).then(r => r.json())).photo_manifest

        // Step 2 — pull the latest photos by sol = max_sol.
        const photosUrl =
            `https://api.nasa.gov/mars-photos/api/v1/rovers/${name}/photos` +
            `?sol=${manifest.max_sol}&api_key=${API_KEY}`
        const photos = (await fetch(photosUrl).then(r => r.json())).photos || []

        res.send({
            rover: {
                name: manifest.name,
                launch_date:  manifest.launch_date,
                landing_date: manifest.landing_date,
                status:       manifest.status,
                max_sol:      manifest.max_sol,
                max_date:     manifest.max_date,        // most-recent photo date
                total_photos: manifest.total_photos,
            },
            photos,
        })
    } catch (err) {
        console.error('rover error:', err)
        res.status(502).send({ error: String(err) })
    }
})


app.listen(port, () => console.log(`Mars Dashboard listening on http://localhost:${port}`))
