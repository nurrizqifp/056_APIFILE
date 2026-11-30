const db = require("../models");

const Komik = db.Komik;
const Author = db.Author;
const Genre = db.Genre;

async function getAll(req, res) {
  try {
    const komik = await Komik.findAll({
      include: [
        {
          model: Author,
          as: "author_detail",
          attributes: ["id", "name", "email"]
        },
        {
          model: Genre,
          as: "genre",
          through: {
            attributes: []
          }
        }
      ]
    });

    return res.status(200).json(komik);
  } catch (error) {
    return res.status(500).json({
      message: error.message
    });
  }
}

async function create(req, res) {
  try {
    const {
      title,
      description,
      synopsis,
      author,
      release_year,
      author_id,
      genre_ids
    } = req.body;

    const existingAuthor = await Author.findByPk(author_id);
    if (!existingAuthor) {
      return res.status(404).json({
        message: "Author not found."
      });
    }

    const image = req.file
      ? req.file.filename
      : null;

    const komik = await Komik.create({
      title,
      description,
      synopsis,
      author,
      release_year,
      image,
      author_id
    });

    if (genre_ids && genre_ids.length > 0) {
      const genres = await Genre.findAll({
        where: {
          id: genre_ids
        }
      });

      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(komik.id, {
      include: [
        {
          model: Author,
          as: "author_detail"
        },
        {
          model: Genre,
          as: "genre",
          through: {
            attributes: []
          }
        }
      ]
    });

    return res.status(201).json({
      message: "Komik successfully added.",
      data: result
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

    const {
      title,
      description,
      synopsis,
      author,
      release_year,
      author_id,
      genre_ids
    } = req.body;

    const komik = await Komik.findByPk(id);

    if (!komik) {
      return res.status(404).json({
        message: "Komik not found."
      });
    }

    await komik.update({
      title,
      description,
      synopsis,
      author,
      release_year,
      author_id
    });

    if (genre_ids) {
      const genres = await Genre.findAll({
        where: {
          id: genre_ids
        }
      });

      await komik.setGenre(genres);
    }

    const result = await Komik.findByPk(id, {
      include: [
        {
          model: Author,
          as: "author_detail"
        },
        {
          model: Genre,
          as: "genre",
          through: {
            attributes: []
          }
        }
      ]
    });

    return res.status(200).json({
      message: "Komik successfully updated.",
      data: result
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

    const komik = await Komik.findByPk(id);

    if (!komik) {
      return res.status(404).json({
        message: "Komik not found."
      });
    }

    await komik.destroy();

    return res.status(200).json({
      message: "Komik successfully deleted."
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
