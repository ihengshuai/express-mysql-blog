const { BaseController } = require("../../helper/base.controller");
const { ListResultVO } = require("../../vo/list-result.vo");
const { useDatabase } = require("../../mysql");
const dayjs = require("dayjs");
const { UnauthorizedError } = require("../../helper/error");

const db = useDatabase();

/** 文章控制器 */
class PostController extends BaseController {
  BASE_URL = "/api/posts";
  ROUTES = {
    "get|": this.getPosts,
    "post|/create": this.addPost,
    "get|/:id": this.getPost,
    "post|/update/:id": this.updatePost,
    "delete|/:id": this.deletePost,
  };

  // 获取文章列表
  async getPosts(req) {
    const params = req.query;

    const page = Number(params.page || 1);
    const pageSize = params.pageSize || 10;

    const [[{ total = 0 }]] = (await db.query(
      "SELECT COUNT(*) AS total FROM article"
    )) || [[{}]];
    const [results] = await db.query(
      "SELECT a.id, a.title, a.description, a.createTime, a.updateTime, u.username FROM article a LEFT JOIN user u ON a.user_id = u.id LIMIT ?,?",
      [(page - 1) * pageSize, pageSize]
    );

    return ListResultVO.from(
      results.map((l) => ({
        ...l,
        createTime: dayjs(l.createTime).format("YYYY-MM-DD HH:mm:ss"),
        updateTime: dayjs(l.updateTime).format("YYYY-MM-DD HH:mm:ss"),
      })),
      { total, page, pageSize }
    );
  }

  // 新增文章
  async addPost(req, res) {
    const token = await this.getUserToken(req);

    if (!token) throw new UnauthorizedError("请先登录");

    const [updateResult] = await db.query(
      "INSERT INTO article (title, description, content, createTime, updateTime, user_id) VALUES (?, ?, ?, ?, ?, ?)",
      [req.body.title, req.body.description, req.body.content, new Date(), new Date(), token.id]
    );

    if (!updateResult.affectedRows) throw new ClientError("创建文章失败");

    const [[result]] = await db.query(
      "SELECT * FROM article WHERE id = ?",
      [updateResult.insertId]
    );

    return result
  }

  // 获取文章详情
  async getPost(req, res) {
    const id = req.params.id;

    if (!id) throw new ClientError("文章不存在...");

    const [[result]] =
      (await db.query(
        "SELECT a.id, a.title, a.description, a.content, a.createTime, a.updateTime, u.username FROM article a LEFT JOIN user u ON a.user_id = u.id WHERE a.id = ?",
        [id]
      )) || [];

    if (!result) throw new ClientError("文章不存在...");

    return {
      ...result,
      createTime: dayjs(result.createTime).format("YYYY-MM-DD HH:mm:ss"),
      updateTime: dayjs(result.updateTime).format("YYYY-MM-DD HH:mm:ss"),
    };
  }

  // 更新文章
  async updatePost(req, res) {
    const id = req.params.id;

    const [[result]] =
      (await db.query("SELECT id FROM article WHERE id = ?", [id])) || [];

    if (!result) throw new ClientError("文章不存在...");

    const [updateResult] = await db.query(
      "UPDATE article SET title = ?, content = ?, description = ? WHERE id = ?",
      [req.body.title, req.body.content, req.body.description, id]
    );

    if (!updateResult.affectedRows) throw new ClientError("更新文章失败...");

    return true;
  }

  // 删除文章
  async deletePost(req) {
    const id = req.params.id;
    const [[result]] =
      (await db.query("SELECT id FROM article WHERE id = ?", [id])) || [];

    if (!result) throw new ClientError("文章不存在...");

    const [updateResult] = await db.query("DELETE FROM article WHERE id = ?", [id]);

    if (!updateResult.affectedRows) throw new ClientError("删除文章失败...");

    return true
  }
}

module.exports = PostController;
