const jwt = require("jsonwebtoken");
const { useAppConfig } = require("../../config");
const { BaseRenderController } = require("../../helper/base-render.controller");
const PostController = require("../post/post.controller");
const { ForbiddenError } = require("../../helper/error");

const { TOKEN_COOKIE_KEY, APP_SECRET } = useAppConfig();

class RenderController extends BaseRenderController {
  BASE_URL = "";
  ROUTES = {
    "get|": this.renderHomePage,
    "get|/article/detail/:id": this.renderArticleDetail,
    "get|/article/create": this.renderCreateArticlePage,
    "get|/article/update/:id": this.renderUpdateArticlePage,
    "get|/login": this.renderLoginPage,
    "get|/register": this.renderRegisterPage,
    "get|/logout": this.logout,
  };


  // 访问首页
  async renderHomePage(req, res) {
    const payload = {
      ...req,
      query: {
        ...req.query,
        page: 1,
        pageSize: 10,
      },
    };

    const result = await PostController.instance.getPosts(payload, res);

    res.render("index", { articles: result.list, pager: result.pager });
  }

  // 访问文章详情
  async renderArticleDetail(req, res) {
    try {
      const result = await PostController.instance.getPost(req, res);

      res.render("article", { article: JSON.stringify(result), title: result.title, description: result.description, username: result.username, createTime: result.createTime });
    } catch (error) {
      res.render("error", { error: error.message });
    }
  }

  // 创建文章
  async renderCreateArticlePage(req, res) {
    const token = await this.getUserToken(req)

    if (!token) throw new ForbiddenError("请先登录")

    res.render('article-create')
  }

  // 编辑文章
  async renderUpdateArticlePage(req, res) {
    const token = await this.getUserToken(req)
    if (!token) throw new ForbiddenError("请先登录")

    const result = await PostController.instance.getPost(req, res);
    res.render('article-update', { article: JSON.stringify(result), ...result })
  }

  // 访问登录页面
  async renderLoginPage(req, res) {
    const token = req.cookies[TOKEN_COOKIE_KEY];

    try {
      if (token && (await jwt.verify(token, APP_SECRET))) {
        res.redirect(this.routes.routeMap["get|"].path || "/");
      } else {
        res.render("user/login");
      }
    } catch (error) {
      res.render("user/login");
    }
  }

  async renderRegisterPage(req, res) {
    res.render("user/register");
  }

  /** 登出 */
  async logout(req, res) {
    res.cookie(TOKEN_COOKIE_KEY, null, { maxAge: 0 })

    res.redirect("/")
  }
}

module.exports = RenderController;
