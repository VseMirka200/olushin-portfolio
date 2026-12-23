use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};
use std::path::Path;

use anyhow::{bail, Context, Result};

fn files_match(source: File, published: File) -> io::Result<bool> {
    if source.metadata()?.len() != published.metadata()?.len() {
        return Ok(false);
    }
    let mut source = BufReader::new(source);
    let mut published = BufReader::new(published);
    loop {
        let expected = source.fill_buf()?;
        let actual = published.fill_buf()?;
        let len = expected.len().min(actual.len());
        if len == 0 {
            return Ok(expected.is_empty() && actual.is_empty());
        }
        if expected[..len] != actual[..len] {
            return Ok(false);
        }
        source.consume(len);
        published.consume(len);
    }
}

fn verify_directory(source_dir: &Path, published_dir: &Path) -> Result<()> {
    for entry in fs::read_dir(source_dir)
        .with_context(|| format!("Не удалось прочитать {}", source_dir.display()))?
    {
        let entry = entry
            .with_context(|| format!("Не удалось прочитать запись в {}", source_dir.display()))?;
        let source = entry.path();
        let published = published_dir.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            verify_directory(&source, &published)?;
        } else if source.is_file() {
            if !published.is_file() {
                bail!("Не найден файл: {}", published.display());
            }
            let open = |path: &Path| {
                File::open(path).with_context(|| format!("Не удалось открыть {}", path.display()))
            };
            if !files_match(open(&source)?, open(&published)?).with_context(|| {
                format!(
                    "Не удалось сравнить {} и {}",
                    source.display(),
                    published.display()
                )
            })? {
                bail!("Файл изменён: {}", published.display());
            }
        }
    }
    Ok(())
}

fn main() -> Result<()> {
    verify_directory(Path::new("portfolio/content"), Path::new("site/content"))
}
