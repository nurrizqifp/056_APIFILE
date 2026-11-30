const db = require("../models");

const Genre = db.Genre;

async function getAll(req, res) {
  try {
    const genres = await Genre.findAll();

    return res.status(200).json(genres);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function create(req, res) {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({
        message: "Genre name is required."
      });
    }

    const existingGenre = await Genre.findOne({
      where: { name }
    });

    if (existingGenre) {
      return res.status(409).json({
        message: "Genre already exists."
      });
    }

    const genre = await Genre.create({
      name,
      description
    });

    return res.status(201).json({
      message: "Genre successfully added.",
      data: genre
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const genre = await Genre.findByPk(id);

    if (!genre) {
      return res.status(404).json({
        message: "Genre not found."
      });
    }

    await genre.update({
      name,
      description
    });

    return res.status(200).json({
      message: "Genre successfully updated.",
      data: genre
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;

    const genre = await Genre.findByPk(id);

    if (!genre) {
      return res.status(404).json({
        message: "Genre not found."
      });
    }

    const komik = await genre.getKomik();

    if (komik.length > 0) {
      return res.status(400).json({
        message: "Genre is still used by komik and cannot be deleted."
      });
    }

    await genre.destroy();

    return res.status(200).json({
      message: "Genre successfully deleted."
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

module.exports = {
  getAll,
  create,
  update,
  remove
};
