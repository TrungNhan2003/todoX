/**
 * Base Repository with common CRUD operations
 * Provides generic methods that all repositories can inherit
 */
class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async create(data) {
    return await this.model.create(data);
  }

  async findById(id, options = {}) {
    const { populate = [], select = null } = options;
    let query = this.model.findById(id);

    if (select) query.select(select);
    populate.forEach((path) => query.populate(path));

    return await query;
  }

  async findOne(filter, options = {}) {
    const { populate = [], select = null } = options;
    let query = this.model.findOne(filter);

    if (select) query.select(select);
    populate.forEach((path) => query.populate(path));

    return await query;
  }

  async find(filter = {}, options = {}) {
    const {
      populate = [],
      select = null,
      sort = '-createdAt',
      page = 1,
      limit = 10,
    } = options;

    let query = this.model.find(filter);

    if (select) query.select(select);
    populate.forEach((path) => query.populate(path));
    query.sort(sort);

    // Pagination
    const skip = (page - 1) * limit;
    query.skip(skip).limit(limit);

    return await query;
  }

  async findWithPagination(filter = {}, options = {}) {
    const {
      populate = [],
      select = null,
      sort = '-createdAt',
      page = 1,
      limit = 10,
    } = options;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.model
        .find(filter)
        .select(select)
        .populate(populate)
        .sort(sort)
        .skip(skip)
        .limit(limit),
      this.model.countDocuments(filter),
    ]);

    return {
      data,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async update(id, data, options = {}) {
    const { newDoc = true, runValidators = true } = options;
    return await this.model.findByIdAndUpdate(id, data, {
      new: newDoc,
      runValidators,
    });
  }

  async delete(id) {
    return await this.model.findByIdAndDelete(id);
  }

  async softDelete(id) {
    return await this.model.findByIdAndUpdate(id, {
      deletedAt: Date.now(),
    });
  }

  async count(filter = {}) {
    return await this.model.countDocuments(filter);
  }

  async exists(filter = {}) {
    const doc = await this.model.findOne(filter).select('_id');
    return doc !== null;
  }
}

export default BaseRepository;
