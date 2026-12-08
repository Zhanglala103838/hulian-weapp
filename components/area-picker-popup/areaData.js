// components/area-picker-popup/areaData.js
// 行政区划三级数据（省 -> 市 -> 区县），随组件自包含，无需接口。
// 结构：[{ code, name, children: [{ code, name, children: [{ code, name }] }] }]
// 说明：此处内置一份「代表性样本」（4 直辖市 + 若干省份），足以演示三级联动。
//      落到业务项目时，用完整的国家行政区划数据（如 pca-code / area-data）替换本文件即可，
//      组件逻辑不依赖数据规模。直辖市的 city 层保留「市辖区」占位，与 utils/regionFormat.wxs 的
//      直辖市折叠逻辑配套。
module.exports = [
  {
    code: '110000', name: '北京市', children: [
      {
        code: '110100', name: '市辖区', children: [
          { code: '110101', name: '东城区' },
          { code: '110102', name: '西城区' },
          { code: '110105', name: '朝阳区' },
          { code: '110106', name: '丰台区' },
          { code: '110108', name: '海淀区' },
          { code: '110111', name: '房山区' },
          { code: '110114', name: '昌平区' }
        ]
      }
    ]
  },
  {
    code: '120000', name: '天津市', children: [
      {
        code: '120100', name: '市辖区', children: [
          { code: '120101', name: '和平区' },
          { code: '120102', name: '河东区' },
          { code: '120103', name: '河西区' },
          { code: '120104', name: '南开区' },
          { code: '120110', name: '东丽区' },
          { code: '120116', name: '滨海新区' }
        ]
      }
    ]
  },
  {
    code: '310000', name: '上海市', children: [
      {
        code: '310100', name: '市辖区', children: [
          { code: '310101', name: '黄浦区' },
          { code: '310104', name: '徐汇区' },
          { code: '310105', name: '长宁区' },
          { code: '310106', name: '静安区' },
          { code: '310107', name: '普陀区' },
          { code: '310115', name: '浦东新区' },
          { code: '310117', name: '松江区' }
        ]
      }
    ]
  },
  {
    code: '500000', name: '重庆市', children: [
      {
        code: '500100', name: '市辖区', children: [
          { code: '500103', name: '渝中区' },
          { code: '500105', name: '江北区' },
          { code: '500106', name: '沙坪坝区' },
          { code: '500107', name: '九龙坡区' },
          { code: '500108', name: '南岸区' },
          { code: '500112', name: '渝北区' }
        ]
      }
    ]
  },
  {
    code: '440000', name: '广东省', children: [
      {
        code: '440100', name: '广州市', children: [
          { code: '440103', name: '荔湾区' },
          { code: '440104', name: '越秀区' },
          { code: '440105', name: '海珠区' },
          { code: '440106', name: '天河区' },
          { code: '440111', name: '白云区' },
          { code: '440113', name: '番禺区' }
        ]
      },
      {
        code: '440300', name: '深圳市', children: [
          { code: '440303', name: '罗湖区' },
          { code: '440304', name: '福田区' },
          { code: '440305', name: '南山区' },
          { code: '440306', name: '宝安区' },
          { code: '440307', name: '龙岗区' },
          { code: '440309', name: '龙华区' }
        ]
      },
      {
        code: '440400', name: '珠海市', children: [
          { code: '440402', name: '香洲区' },
          { code: '440403', name: '斗门区' },
          { code: '440404', name: '金湾区' }
        ]
      }
    ]
  },
  {
    code: '330000', name: '浙江省', children: [
      {
        code: '330100', name: '杭州市', children: [
          { code: '330102', name: '上城区' },
          { code: '330105', name: '拱墅区' },
          { code: '330106', name: '西湖区' },
          { code: '330108', name: '滨江区' },
          { code: '330110', name: '余杭区' }
        ]
      },
      {
        code: '330200', name: '宁波市', children: [
          { code: '330203', name: '海曙区' },
          { code: '330205', name: '江北区' },
          { code: '330206', name: '北仑区' },
          { code: '330211', name: '镇海区' }
        ]
      }
    ]
  },
  {
    code: '320000', name: '江苏省', children: [
      {
        code: '320100', name: '南京市', children: [
          { code: '320102', name: '玄武区' },
          { code: '320104', name: '秦淮区' },
          { code: '320105', name: '建邺区' },
          { code: '320106', name: '鼓楼区' },
          { code: '320111', name: '浦口区' }
        ]
      },
      {
        code: '320500', name: '苏州市', children: [
          { code: '320505', name: '虎丘区' },
          { code: '320506', name: '吴中区' },
          { code: '320507', name: '相城区' },
          { code: '320508', name: '姑苏区' },
          { code: '320509', name: '吴江区' }
        ]
      }
    ]
  },
  {
    code: '510000', name: '四川省', children: [
      {
        code: '510100', name: '成都市', children: [
          { code: '510104', name: '锦江区' },
          { code: '510105', name: '青羊区' },
          { code: '510106', name: '金牛区' },
          { code: '510107', name: '武侯区' },
          { code: '510108', name: '成华区' }
        ]
      },
      {
        code: '510700', name: '绵阳市', children: [
          { code: '510703', name: '涪城区' },
          { code: '510704', name: '游仙区' },
          { code: '510705', name: '安州区' }
        ]
      }
    ]
  }
];
