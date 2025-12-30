export default class HomeControlller {
  static Home = (req, res) => {
    res.render("pages/home", {
      showNavbar: false,
      pageCSS: "/css/home.css",
    });
  };
}
