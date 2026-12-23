use std::fs::{self, File};
use std::io::{self, BufRead, BufReader};
use std::path::Path;

use anyhow::{bail, Context, Result};

fn files_match(source: File, published: File) -> io::Result<bool> {
    if source.metadata()?.len() != published.metadata()?.len() {
        return Ok(false);
    }
    buffers_match(BufReader::new(source), BufReader::new(published))
}

fn buffers_match(mut source: impl BufRead, mut published: impl BufRead) -> io::Result<bool> {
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
        // Буферы могут заполниться по-разному. Продвигаем оба только на длину сравнения.
        source.consume(len);
        published.consume(len);
    }
}

pub fn verify_directory(source_dir: &Path, published_dir: &Path) -> Result<()> {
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn compares_matching_data_with_different_buffer_boundaries() -> io::Result<()> {
        let data = b"0123456789";
        let source = BufReader::with_capacity(3, &data[..]);
        let published = BufReader::with_capacity(4, &data[..]);
        assert!(
            buffers_match(source, published)?,
            "Содержимое совпадает при разных размерах буферов"
        );
        Ok(())
    }

    #[test]
    fn rejects_changes_and_trailing_bytes_after_matching_prefixes() -> io::Result<()> {
        let expected = b"0123456789";
        for changed in [b"012345678X".as_slice(), b"0123456789X", b"012345678"] {
            let source = BufReader::with_capacity(3, &expected[..]);
            let published = BufReader::with_capacity(4, changed);
            assert!(
                !buffers_match(source, published)?,
                "Нужно отклонить изменённое содержимое: {changed:?}"
            );
        }
        Ok(())
    }
}
