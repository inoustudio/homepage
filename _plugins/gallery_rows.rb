# 사진 크기(가로·세로)를 읽어 세로 사진이 한 줄을 혼자 쓰지 않도록 줄을 나눕니다.
module InouGallery
  def self.jpeg_size(path)
    File.open(path, 'rb') do |f|
      return nil unless f.read(2) == "\xFF\xD8".b
      loop do
        b = f.read(1) or return nil
        next unless b == "\xFF".b
        m = f.read(1).ord
        next if m == 0xFF || m == 0xD8 || (0xD0..0xD7).cover?(m)
        len = f.read(2).unpack1('n')
        if [0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF].include?(m)
          f.read(1)
          h, w = f.read(4).unpack('nn')
          return [w, h]
        end
        f.seek(len - 2, IO::SEEK_CUR)
      end
    end
  rescue StandardError
    nil
  end

  def self.ratio(src, source)
    [File.join(Dir.pwd, src), File.join(source, src)].each do |p|
      next unless File.file?(p)
      s = jpeg_size(p)
      return (s[0].to_f / s[1]).round(4) if s && s[1].positive?
    end
    1.5
  end

  # pair: 여기에 적은 사진은 다음 사진과 같은 줄에 둡니다.
  def gallery_rows(photos, pair = nil)
    src = @context.registers[:site].source
    pair = Array(pair)
    items = Array(photos).map { |p| { 'src' => p, 'r' => InouGallery.ratio(p, src) } }
    rows = []
    i = 0
    full_next = true
    while i < items.size
      it = items[i]
      if pair.include?(it['src']) && items[i + 1]
        rows << [it, items[i + 1]]; i += 2; full_next = true
        next
      end
      if it['r'] < 1
        nxt = items[i + 1]
        if nxt
          rows << [it, nxt]; i += 2
        elsif rows.any? && rows[-1].size == 1
          rows[-1] << it; i += 1
        else
          rows << [it]; i += 1
        end
        full_next = true
      else
        nxt = items[i + 1]
        if !full_next && nxt && nxt['r'] >= 1
          rows << [it, nxt]; i += 2; full_next = true
        else
          rows << [it]; i += 1; full_next = false
        end
      end
    end
    InouGallery.fix_lone(rows)
  end

  # 세로 사진이 혼자 남은 줄은 앞뒤 가로 사진과 짝을 다시 맞춥니다. 순서는 그대로입니다.
  def self.fix_lone(rows)
    port = ->(x) { x['r'] < 1 }
    j = 0
    while j < rows.size
      if rows[j].size == 1 && port.(rows[j][0])
        k = j
        k -= 1 while k > 0 && rows[k - 1].size == 2 && rows[k - 1].all?(&port)
        prev = k > 0 ? rows[k - 1] : nil
        nxt = rows[j + 1]
        if prev && prev.size == 1
          flat = rows[(k - 1)..j].flatten
          rows[(k - 1)..j] = flat.each_slice(2).to_a
        elsif prev && prev.size == 2 && prev.none?(&port)
          flat = rows[k..j].flatten.unshift(prev[1])
          rows[(k - 1)..j] = [[prev[0]]] + flat.each_slice(2).to_a
        elsif nxt && nxt.size == 1
          rows[j..(j + 1)] = [[rows[j][0], nxt[0]]]
        end
      end
      j += 1
    end
    rows
  end
end
Liquid::Template.register_filter(InouGallery)
