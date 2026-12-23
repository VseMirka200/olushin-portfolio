mod achievements;
mod site;
mod verify;

use std::env;
use std::path::Path;

use anyhow::{bail, Context, Result};

const HELP: &str =
    "cargo run --locked --manifest-path tools/Cargo.toml -- [build|check|galleries]\n\
  build      Обновить галереи, собрать и проверить сайт в site/ (по умолчанию).\n\
  check      Проверить актуальность галерей, собрать и проверить сайт в site/.\n\
  galleries  Только обновить Markdown-галереи.\n\n\
PORTFOLIO_SITE_URL задаёт адрес сайта для карты сайта, канонических ссылок и страницы 404.";

fn main() -> Result<()> {
    let args: Vec<_> = env::args().skip(1).collect();
    let command = match args.as_slice() {
        [] => "build",
        [command] if matches!(command.as_str(), "build" | "check" | "galleries") => command,
        [command] if matches!(command.as_str(), "-h" | "--help") => {
            println!("{HELP}");
            return Ok(());
        }
        _ => bail!("Неизвестная команда.\n{HELP}"),
    };
    let tools = Path::new(env!("CARGO_MANIFEST_DIR"));
    let root = tools.parent().context("Не найден корень репозитория")?;
    let portfolio = root.join("portfolio");
    let metadata = tools.join("data/achievements.json");
    let site_url = if command == "galleries" {
        None
    } else {
        Some(site::site_url(
            env::var_os("PORTFOLIO_SITE_URL").as_deref(),
        )?)
    };
    achievements::generate(&portfolio, &metadata, command == "check")?;
    if let Some(url) = site_url {
        site::build_and_publish(root, &url)?;
    }
    Ok(())
}
