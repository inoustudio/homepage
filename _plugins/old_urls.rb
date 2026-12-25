# 예전 홈페이지 주소(/작업이름/)로 들어와도 지금 작업 페이지로 이동합니다.
Jekyll::Hooks.register :site, :post_read do |site|
  site.collections['projects'].docs.each do |d|
    d.data['redirect_from'] = Array(d.data['redirect_from']) + ["/#{d.basename_without_ext}/"]
  end
end
