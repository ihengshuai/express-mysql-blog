class ListResultVO {
  constructor(list, { total = 0, page = 1, pageSize = 10 }) {
    this.list = list;

    this.pager = {
      page,
      pageSize,
      total,
    }
  }

  static from(list, opts = {}) {
    return new ListResultVO(list, opts)
  }
}

module.exports = {
  ListResultVO
};