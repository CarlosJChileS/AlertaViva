alter table alertaviva_private.news_scan_inbox
  drop constraint news_scan_inbox_source_check,
  add constraint news_scan_inbox_source_check check (source in (
    'prefectura-manabi', 'sngr', 'el-diario', 'manabi-noticias',
    'ecu911', 'mit', 'msp', 'mdh', 'cnel', 'inamhi', 'gad-manta', 'gad-guayaquil',
    'quito-informa', 'el-universo', 'el-mercurio', 'el-norte'
  ));
