const mongoose = require('mongoose');

// Register models
require('../models/travlr');
require('../models/logging');

const Model = mongoose.model('trips');
const TripLog = mongoose.model('triplogs');

// GET: /trips
// return a list of all trips
const tripsList = async (req, res) => {
    const q = await Model.find({}).exec();

    if (!q) {
        return res.status(404).json(q);
    } else {
        return res.status(200).json(q);
    }
};

// GET: /trips/:tripCode
// return a single trip by code
const tripsFindByCode = async (req, res) => {
    const q = await Model
        .find({ code: req.params.tripCode })
        .exec();

    if (!q) {
        return res.status(404).json(q);
    } else {
        return res.status(200).json(q);
    }
};

// POST: /trips
// creates a new trip (requires all fields)
const tripsAddTrip = async (req, res) => {
    const newTrip = new Model({
        code: req.body.code,
        name: req.body.name,
        length: req.body.length,
        start: req.body.start,
        resort: req.body.resort,
        perPerson: req.body.perPerson,
        image: req.body.image,
        description: req.body.description
    });

    try {
        const q = await newTrip.save();

        if (!q) {
            return res.status(400).json({ message: 'Trip could not be saved.' });
        }

        // LOG CREATE
        await TripLog.create({
            action: 'CREATE',
            tripCode: q.code,
            changedFields: Object.keys(req.body),
            message: `Trip created: ${q.code}`
        });

        return res.status(201).json(q);

    } catch (err) {
        console.error('Error saving trip:', err);
        return res.status(500).json({ error: err.message });
    }
};

// PUT: /trips/:tripCode
// updates a trip (requires all fields)
const tripsUpdateTrip = async (req, res) => {
    const q = await Model.findOneAndUpdate(
        { code: req.params.tripCode },
        {
            code: req.body.code,
            name: req.body.name,
            length: req.body.length,
            start: req.body.start,
            resort: req.body.resort,
            perPerson: req.body.perPerson,
            image: req.body.image,
            description: req.body.description
        },
        {
            new: true,
            runValidators: true
        }
    ).exec();

    if (!q) {
        return res.status(400).json(q);
    }

    // LOG UPDATE (PUT)
    await TripLog.create({
        action: 'UPDATE',
        tripCode: q.code,
        changedFields: [
            'code',
            'name',
            'length',
            'start',
            'resort',
            'perPerson',
            'image',
            'description'
        ],
        message: `Trip updated (PUT): ${q.code}`
    });

    return res.status(200).json(q);
};

// PATCH: /trips/:tripCode
// updates only provided fields
const tripsPatchTrip = async (req, res) => {
    try {
        const patch = {};
        const allowedFields = [
            'code',
            'name',
            'length',
            'start',
            'resort',
            'perPerson',
            'image',
            'description'
        ];

        allowedFields.forEach((field) => {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                patch[field] = req.body[field];
            }
        });

        if (Object.keys(patch).length === 0) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }

        const q = await Model.findOneAndUpdate(
            { code: req.params.tripCode },
            { $set: patch },
            {
                new: true,
                runValidators: true
            }
        ).exec();

        if (!q) {
            return res.status(404).json({ message: 'Trip not found' });
        }

        // LOG PATCH
        await TripLog.create({
            action: 'UPDATE',
            tripCode: q.code,
            changedFields: Object.keys(patch),
            message: `Trip updated (PATCH): ${q.code}`
        });

        return res.status(200).json(q);

    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
};

// DELETE: /trips/:tripCode
// deletes a trip
const tripsDeleteTrip = async (req, res) => {
    const tripCode = req.params.tripCode;

    const q = await Model.findOneAndDelete({ code: tripCode }).exec();

    if (!q) {
        return res.status(404).json({ message: 'Trip not found' });
    }

    // LOG DELETE
    await TripLog.create({
        action: 'DELETE',
        tripCode: tripCode,
        changedFields: [],
        message: `Trip deleted: ${tripCode}`
    });

    return res.status(204).json(null);
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsPatchTrip,
    tripsDeleteTrip
};
