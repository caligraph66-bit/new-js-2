import database from "../Db/database.js"
const categories = database.categories

//get all the categories
export const getAllCategories = (req, res) => {
    return res.json(categories)
}

//get one category by id
export const getOneCategory = (req, res) => {
    const { id } = req.params
    const category = categories.find((c) => c.id === Number(id))
    if (!category) {
        return res.status(404).json({ error: "Category not found!" })
    }
    return res.json(category)
}
