// Auto-generated from src/nightglass.tbin (8,272 bytes, 03-frozen-ternary)
// 512 -> 64 -> 5 strict {-1, 0, +1} ternary MLP, 0 linear multiplications, zero dependencies.
// Works identically in Node.js and Cloudflare Workers.

export const LABELS = ['verified', 'incomplete', 'contradictory', 'projected', 'needs_review'];
const CODE_BITS = 512;
const CODE_WORDS = 16;
const HIDDEN = 64;
const NUM_CLASSES = 5;
const WEIGHT_COUNT = HIDDEN * CODE_BITS + NUM_CLASSES * HIDDEN;

const MODEL_B64 = 'WIAJgBohCmpBZFoJBkBKoiaCVgoSKGoAViQgIJEgYVKIEBgQmFoqABJISYqlEBWYZYpIkqGFSpqEmhGYiICqmRSCBEGaqaIGACEopGkCESpqCAqJKqAWVJEaImgFQIKABFqhklCqAQiZEpYaKYaCQCmBKoiKCpCggpIASAiGkkKAKkmhgJFiEZKYIhlgBlghqhiAQQYlERSEBoaIkoYIoFJIapKBIGiFIoGIYomECBCKIagEooloiWYoKgJKUiqYYChZEpEmoCKBFWQaVgBimpWogKGYKBBIooIARoCqZiUAoUAkqYqEhKopJBIVaYKhaFoJGmISokVqCEVKAAhpQmUFRRqUqECJhKJBIQkCIQEiRESVESSSkpmJgUiGYFgZQWiEWIBiCqGVUKSZZUFQQoJKARGZIQaWZpaRCJFqgCCBCZikEoBCAkFJYoVAghAZApGCUFFIAAVqphRoEaUUGBqKmAAJZaSRGhJAgiJmqmhGlQAgpZhoQSRgIKQRIliqmVkRpJoBBImEhiVISZqoZaGmZhJpohgkmAaoIFKQiAqGCAFWamWBYggAmRICQCCqUllGhAVoqkIKWAoaGAaZKWEKhAJVgKBpBaUqQRgSEgYlIYSpgCmCCpioAKpAgZqGBWWilIVWYZZSYIAYIaJigWoGiimiVUJJGESSEWgEYEEoVkAlKCVSgqUgZKiqIoWKZiKgiCiKmVBIakAQiaAYAJkiiqGSpCoIIoAIEqQooBaAhlWRBAEaIgaaoSFgAkhpZSJBpqJoYhEUpggFaRIqimgSKkWJWFREoUZSUggVpoZACIoJIaGKlKKqhEZUFISRSgWEqqmAaECiVmWKEKBkKBWlgGlZligoEplCVoGQoAAJlIggGIKZpQJQhIVppqqGRKFpiUJaiYFJEiKqJRaCgEaQYaikKEWEmoloooYpaoAJCqUSJGKigBpEglJQlpYolqAEImBFJUGqWimIBUmKECBKlRYEKpAqqkIRYUZSKGWSWCEEoSZmqaCqJoiJWFhFSVGaIKIqglgoiYKmhCViaqlIAFJlZhmqWFkSoqKAgFBQZIUUoVhJVASpUiSiCFaJRYARCkYioghRKRJBQSAqiSRQBqgmVKUZJRCaIWBmaaASElAmUEkCGZmgpUQlBJCQIFFGmChBSmpgWZiSmggZAVCoYQClRpiRIYoKoWhCgBCVQhmkJqJBSaEIKgqhRGElUgWQBBqYBUIFSIQFQYFJBGoGipqhhKgZYqoWaZaEVQmqGSkWIoKWYABioQCSpQaaUoCCBAFYqCWKoqRYSiEikiAmgkFoCWSoYlCiImoiWqghGYkYWoIAFmAqiCpkUpiVlEJmoCCmhSZQaiIRamilGhkSGUoamEIogJQVKFGBUSohABkkpkShIhZQBgGoRUJUgYEpWYIYkKCJWQAQiIUmAopKBYFoBBBopqRSkUFgiZImgmAApKEAZpWlgYGiACKhUpooaEpQpihiipFIhVFYpEKaZBhGVhioVABIklKBiGaFREIBWBiCYgKKBkimUWCAEgVaiJKZFqkRUFJFIoIWqaghBlhKhoKqZgIgpaCmakFKVSQGiJhGloAhKgklkIAqJQEohUUACSKCYmKlaShAEYAZmKqGikKqmqWahApqAWmAWCUYQUEgkQpalKaCYYYFqiQSoQpIKWQhamkAUmhFCoiaCiRqRpaiGAGVGpAlBCpAQEkRhZkIJkVqKACmUJkaoIqASpgihpqaUBiSiKkkGiEhApqaFlQlaUQaWAZmSBYmWUEIoBVqIWpZGogWWGCRJIIWhQIAAgmYYkKQKVUIAKFoihpKpJEFZUJQZYIWSoIGGAAlQFWWikaUEgCFUkphQkaKiKCqpFCgEQJpmZCmpWQkhiqaAiSEQClAIRQgSZEYUlpWQSUpFIqVFoQGqYgJkGhKqBoqoJiKEigIUoQmQQKKEQARJiJWJCghgKZQkEgKgiKUAkBRBSmGVFgCAmphpKoFWICqimYCIRmhSAaQKooqiVpKWZCmBpWKpKWGVhlmmSKIkJBEYiimEFElqoQKIqFSZmlhKhghCIFqlGloYKUIiiUhiaAIZqkqhBIiFiCKSIKgUloCJmIFBRQiYggEhGSIgAEIkmWkJCiElAgEJSUIpFFqSRQJoQihIlmBCKIikQpYQEhhFVgpSSWpKoGkCIqUAgQmpKhBZAaqqAJmJJRIRooWYaJgBSqpmgqBBlQmihpggCGZKZUQQCGqkiIFAWAqJpIZUpEiAmJZKopSCglFKhIYmCIiVFmmIiWoKShggqaFEEFIEYFpJQECJASqiWRqIGGWpBKIGmqGYoqAgSCYlSZkYkIIJKQimUiClqWCWZYYlCGIYpooQaSiqGqYJpKoURGIaApAoIiiEmgAZlgFamBIWgggaCVlKgGhEWEmpqIpogaCKAgClEiEohJoBkJRIJmaqlSIIQEoSQhQpKIUGJVQhVBEoEIolCCSWFYqJkoAUAJiAkAiFJGAJoEBYmoqRimBRAhqEhBGJpJGWaEKImKRmIYkaFiIagEmlKUUIgkUIFqGGZaRiqlaSAJBAUQakVUlRGAKKpkGARkqqSYpBJhmmaqpqZqloYFBGEZgoFgBhaqaSRhWqWSGagmZqhCKImSiGKKJaKWQRhFVikiQYCipRVmggAaliSoVBgKQWghmkggIgIChkgaEikZESSFgYRpoVhZaCRIGkhYhIgJqYSYVWiGREgkiFpSEmKqoaBAYhBKglmRRoqGgAiqEppmgIYIkSkRohoKBQiFBQIREIolKBJRZhqkUCqCWlgoAQQogihWgSmBIJCJKUISEiVYIRCCpoiWVClRSgkQCgpBGWCoAZCIWKqJBlQGIYCEmBIGKSgJVWIpohKKplBmBqYSphkFSAliSZQIZCGZRRRZgIoGIQoqkqqVoIBCaSqIVghYmaAZZgpApgYQhKCKSGRhCYCYGEQKohZmVYSRKBFilgomAFkqFSRploVVQpKgSpYqmKolkiqlmWgCRBCgYqKqlYCglhpYZIoASqKSlmqICVqUlpqIlWIYIqKFogYipSFZCEokiBCJVJBhIWiGAZahAQWSlhSSioKImhBIBmBAYSKCJqKoGWJKGQYGSUEUiZklCkqGiIaqoBAAqhKGRICqBEUkYKhChYKakppIKJoYiqCSJUggYhgkhIIoqiqCgZImQARSaSgGgkQClCJGKCYWIgCSIlIghoUKpqgkJpgCqQAkEpqpaJqmoQKSVqKqaVZIYJoQpEQSlGUKgkIiACiYgoIRaElqilApRgACIIRplRipIkEKVhURgpkQoCoaGQpgCmpEKgCZCiaqAKgggGKYoZBiWYBgpYkWqYoiWIgaiaEqmASJZgYIaoaoRRpChmSBJZmlVUEZSKCYgQgQiiBAmlSGiBRBUlIGBSYWiBCRpqiKBFKBYpImERBqVCEJUYCVmCQQQESpQIVSmWapGGGiGEpaEBEhmgIEUGoAGJqIhFCSiaUKKqRAgKKAFGompoGgpWggAYoqRICEmpqgCiGlpQSKJgCWKEJqqGRkYBpaggFUBAKCqmiaKJZliUiYZIhgCgJRlCiISpEJhYICgGqSgKZhqEJmiiiJaBABiQiKCJqpZBZWCKRgUCBKYmIkkGSCSCZlJaWiQkUiRUZJkYhgVkhUCAKYRkUAhBiAYYpWKWSmEgoKaaRGZCgiAEBhVohFlqEBogooIqoSKGYmqAmkhoUlBhSURAmIhIRmSoYkoIVkVGFAKCUFpSJBVGmAihgmVmUCCCgKoZpAiCgqaKECIgihZiSmoGgIIQSogpWYESUoRmUIVlEgKkhiBIiASqokAAJgJQIGaAEQkgaCaQlIpZqKREggAiSBBBhYAKqYBiRRZhIKBJSBhiRqEgmlkmlqJiCqUIiQIlgoYlJRiamKIJggYZYZWKJmqEkYUiJEZgIGZkpGAESCIZGBFBoFpZqilKpAhWioARVgGGUmhBBoUiJGgiIJSBmChaWSASiUgYgiIlWBARSGgAKmKFaYaoaJKmWpCUIIUoRBqAiqggkZlQYhQlqlgYFKKpZQYkWiYkSgVlBmkpQJIRpqoJKpoRaSgCqakUWUEBhilQokgBUmUSpQQEJIBqIUAaUSVaZKiERoJUZACqkgSVpYmJZGJZBpggKEKqIKpmqAhCRAImRCqgKqGhqRqUgCCCgKSCigAGElqgBlICGmgBaKKAFpgYGQlJBSqlCpSVEGRlahAACKIIaWgqmCYEFAWYCmQWQhJhohKgaagkiCEJaCCKFFUaoqKqoIIQoCJkpSgICWKGGmpEgEQiopkkQpYKKABImShJmSKVGBoWAaKWIWJCkEAmUJWAWWmEiSYQoFBipQZmgkYQhipiUFgkJAqiikkgoYIEIFWiAhSIaGaGGhIYCVIZKClgUIVipgIKUVQCKIpEoKWGABIqmFpoYQFqaCCZmUWiWZJoIIoUmiEZGGVaQQpGSUBKGJoYEFAqSqaCEBICkSIVGmZSqFYhYhGWgJlFhaUhhhhoEiGQJZlhZQhBQgaKpYZkYhqKqlRoYGBKCoCRJIiKUqgAopWRoaFhFkSJRVJoiiZggqYoohImgBYmYYaEVliQgphKgIYCGZqVhIQGYJVqhQKAaVGhSJKlgAWQVJlKUAAaClgpCIoVIAABYqYABFQSIKhhJGRaGZmSKhISQUCoVgIihYhSoSSSWZmgiUaiWpIZBaCIBEGFqiBgJhZpEopaoFYJClEWoIiqaRQZCoYQIYCFkkoWIWSAgChUWhmASCoqoYSqSQJRqZmJCCKJkCGqqJSImVkRmhmmaIBoWFqBpKFkJKhJIagmmqGIBGCFIWIASpYWUoqCapKRCkYJZQClZmiiQBRYIgSAqBgAqYGCpqaqqIYGlQgpqYUWUIBSmSqpEioAqpKoGJmAlqUYgGAJhGQIKRBoCJglFFEVQZUCGiVpaGJElUAQURJFJSFIFZCSaogWSAGGpBEIoaCqAGBQiKKhiSClEoIogZYRhElBFaGKYRiUmlkgEBRkAQFKEZgphAGYIIUIhFApppGQgQmBQJhmIoggZgKFiEJiQakimoSSlBCSSkUqUSaYIGQEpQFoImGIKWQWIESUYZiKmEmEKYgCABASgqIomZFVVIiUmCCgAoiSElCqCYhBEQGKKCEllpFSkYRhQBVmipCAKoFlkhBmIgqhgUAUJmCogolhlYKYJaBJoYFKEEiGpgJiGQiiqJIJUWokSSoVqKKKqCiCWqWghlEWmhoChVQhJlFQSAAGKqYFBCKCJRRKBQpJEAoEAimooZBEmmiIIYCCYiAVGVFoGhZSmgqJoYiomKgJQRZFCBKJpIUFihCoAFEaiEUqYGJiiKJGZlipBQYKkVKJCQCCFimIIFkRSgJCZohECVYARIJJKQighCBhlhohqIRYIJFSEokBYBJEKEVqoAQlWlhkAkoRaoiJJCWUoWlRKGBKQQiaggUoggQaKAYKEFJhYAaGFggWGaZQiZoqoIEqgJJQRQUIialqQhRQImESaURoFBmYJgYaYICAoqICAAQakUIJKAAFokGAGlaQlRkYopISaiEloGapCIagqoSBGIpKmgoJBoCgGgBKYgYJlqQpRgKIZBCpoqVChJiRqqIAogBomKRIBolJiKIBIEoaoEYKgoopBqZYhiWhQZqSRqgGCkABBAYBogWCBQYSkoYoaWIAUgoSSYhCUiZqWVloWoSCKFKQilqKCmChCAYpkpBEGkaEqpZlYoEgYBAkghgCmVUIVhiokCFBqICpgKKSAShJRQJKISCApggkokihQUWlkCCUiIGhAZqqWJYiIAkaaIZiYkKimQQWEBZVgaAaJQBApYoiomACRZAhhFUkKECQFmYpqgAgQYKmUoBokmgFFgqqlhokpgRFVpGRVBgCkIAVkhoCKBioIUCYGaSAkqhmIQYElCEKUKYJCVCiIiqgghEoqAQpmmgoQiBJGAImiUqqRFBAChVKqaRiZJhqYkEJoiqAWCoVhSpCQmBUCSQApiZpQopYhEmmQqpGYJYaooSEIlkFggKiGZRZlJBCIiIVAqGlihEKCWqoIFKESAkCEJCpiRQIlIFhYgmhJCFihICVIkYKJEKggmUgACqUAailFhSKQmaWFIWKmBJRkKoRgGKIUQqSISAEKBEKmCaBWgqGpgSWBShRQEgiSgFEqpAhAGFiEqEIiKJCVBoFZoiikggiJBEaUmhIUJFhFSZVgUBKqCGFQlIaoEIIIGElSSaGQhigShoKqokpIpmoUgmGAKIAqWJiGWoWaAgKkZRYoFapIkZaVAlgpQEZIKCmaEGaAWkYRmlQooqVYUpZBhKkapiggAkgYkIJKBYqKZBWpiIRGigqkFaaRBgRqCRUIiAWRWogSlEQZCgUipgSAakCFWCgAFCkAkFFGlmYpQYAIKUABmYqmaRFkAZgBoJhZQEIFgiGgkkKUFoooCWARggEmgmaGUhQGAFiggZQJSZSSWVhBQaUgIZkFoIAiJmiiZFqliYRKAhCRhEkKiCAYZZVIlQBoWCAgJIEKQoChCipkpgSJiQJpAGmlKgJoEhpJAUIhgIholAAmqpiRgAJWUAlQIFRoiVGAWaIJEKCKIaUimCYCJpGAkmJKCaVoQKIqGQlWJBYqoYASCigoFpJAKJWhqZIiFiYFgqASqlGQFklhohBSJgqkYWIggZooCBlGAARIKVZAlEAIqWUmCIpoJAVKCkImIYKIpooAQiFgGGYkSKqWAgEqCZhGaYmUCUAIKWaqYmSoqqZSJSmkKBQVIgigmipokAihlRqRGQqWYihRgSCIqWRmRqikoJhJhEklAQCohGCVkZVqIqKJqGkhWQqgiqVAhVJQIgKJmGoSoiKkqoIoImkGICiIQlphoFmaIGoQaIgRioZSYEAYAYagogGhkogISJkKSpiSCqGJaIqCoaIaRagZIkgEYEIUZoIBZlhiiCAoCKahCSkoSqAJoiqGYakSAZIpJIGFiYhaiAWhAJJCURUQaaCQgBCqWqEAGCiahSmkBCBJRKmBimqIoJWBCQVlghgGKJRCESQSEYFBiSCFlAhCkiCIkKIaVYiCFgaoiqCpmplRgSQagFqKRSAklIoBSKCEFiAKJKkqmACIqSCSCEigBlqKaAgIqgIWQGmImKAkICRYIJJhkYAoWAJYighUhiZkoRiYgVoJCAGKKqVJaIKglAAlqSCKYWhWkCaGCiRWaFqBCCilhkUpCAAoaKiUBCBJRYgRpCohCEAGBlFqqQSpmImCRlAkqJoBoakBqBGiBKkShBCGJEBESRKkhoVkmKAgGEkRIJFipiYgAkmAhIIQAgFUIkmSaholhIqCVSgIBmFKiQKFqYEpKYFQhEKIAgmaWCpCWmSBikEFEWkkKERqIESaikCJAooqgZaiShkaCAWRCoYEhKEiFlaUkGCFFZApYlmKQIhURmBJAgKoCIAIRUQGqgKSgUFhBViEImIFpGQaKQkaUBQiFKFqYKCEagqESAWSBJqaiqhBKAgBqpIkSZkoRBIgkIgBlGAEimqWoSGWKlaEaCBiEFWSlYIkCYKYCBBCYamhYJJqSGBEKYGqpFoSZmZhAFYoBkSBkBCkoalSoIiSSQaAJmQKkGKSIhIGUUCIAIgEhYYRSkAFQoSJQgWEIGSopAYWiGiRRhaQSBFgkYhaEmpkipgpBFKAQUCgYiRGgVgSBgQoGRqJSAYomkKAmKIQkBKIUqGpYqKGACmGgqIgEgoaphpEASaEpQaomAiIZalhGoBlmCqBZoAKRgGJpEioRRgQhgmohJSFJKEGaCgYKokoUBAgphpEJCYBYkgGJYqoGlGoKQFFlGYBZghgkBGlYFSSKhAgChAkIJBSQKiAAIYEhiAImQUCqVBWiREqkAABqJQkGplSkAYlaYiKQYKWEEWCgKRGqKpCFgRBJSCFISBCEhGoCCCRSgmIIEipSGKKmClhBqiooKgqhKqAgJgAiYIZqIEmFRRBCBhUGgqamkKIqigJgipUGRBliRVYSVIYQYqURlKCgmqkRiaiSqRgBaAqJGAAJYAqEKJABhhShGVZGGEAACZEQWASCqBpgApApmomippQAkEomEkpgGVKEZhgkkhhGAJgAQESpmmgQaKKJURCAEkoWEKKhiGGCpUiamIkRoUZEiBmYopYgBUURYUQFoikahREgpSKCaZRkUEViAYFkqmFYalKGiZiRBoCYKkgoJgZmZYWSJICQIqVKZYiVKZVGmqhqmJSEKhJBqSZihRmCgZqIKkAQIKISlqoaKqiqIkZKiJBGQlWWmEBEoRAQqmKAiSglKAQApoaFioSIkppmoqSiYhEqEApqBCVZIqhmIpqAiVEmCGJqIlCRqRIikKApKlEQFkiFAAFBJKBWKIJqgaKgKpBAgIQCEAlqEKZSQoFUoqagIYYChlkUiaWACYqIaqYYUigEpVYaiqUKYCCSmYGhSYJVmYCVYBIhSKBqoQFllKKmKmkGJqSWRKlKBoBSFWYRgCmKohJkSSUgoIlZCKYaYhkVogkGCFqBimFhpCAhWoVYSpKKIaYapBalqUhoIIgUFIqJCVglUCoGGqJGBYKAIqClmgGggqapmIpgCCAmqCgpUKpYCpmRZqmCQFgaYpoKGWGipiokKqpRhilUUJKSlAIioipaApmYiISGqRGKUUIIkIgChiJEmlhhmKpKKBImaQgRiaGUKIQpQqlYaGFYoEFmkKaggCVJgiUaqiVoamKKKAEEUIphihBimoAFiiVJUZKpmQgGiAohqGWJBKUJUJaVICgmiGkgVKCKKCWqaERlUREEJoqBJgoAIWgGqEBkEohKAIEiGBgCFBQJgQiopBCVaGQFVkGCaGRhaihSoCGIgSkVCYJhBAlUSqppAhkYkUKSJZKZJAGGCWgFWIBKkmkEBWZYSQqkWkYgmpgamgoCJmQYZUQWaGlIKRUYamFmahIqUCIqUQBRRUiUFIkWaSmKJIAABgCCmAGGlVkmSCikggRYgkIIZBoGKIpFgEilIhIGFaEAVARQoqGqIkRqAlhKIIKIEBRoCqogogSiVAiaQmmGiIZAggECSqBUlIEmplqloKIZZhkCShEWGhEJGZqoQGQYARUFoooEIUpRiQhJoKGpaEpYICQAQFVEYJIUZgElIpCGIZBGoIooWoUBEYKGQRQGkqJgpgqQSKZoFCUoKIQgikghQJYBGIZgIYBISCgABWKKRpRoAVKgKpCQoEJEIqSWGKQQBAKoiqpSiqSpIGAmKEFoBoVSJpFVGlIQiCoYiAkGAQVmgkiJqJBJREIQhqGZoioBEZqAFkWCKKIkRKSEpiJpGmqUAGaaWhkZBJYpaCQmgKWqZoCgZaEqQkgBplIoEYYJQiaKGISFmSBpEgSgFoYZpiBQAElYAIBhCggRpARBJGEZSISgppGWhIRFoKGGQFAFBpGihCAiACklkoqgpalJKaqISSCmgRkBkZYYYiFESmVooCJkEgqkQVYmJJYWZKkBgAhpRgAEpWiJARaCaCkJkoJFAoAWEpQRRSgggRFQiCSliAqAVKlohiJVEaoloqmAGYiqCEBCiaAEhmWaGJkkBCIBpJBoBVIoZEZYERikhiICopiYSBUBIIoQiSAZICUEAgVKVFEBYlqBVIKWiZIaQBCACJaFZGWFCghAKiIAiABqoFggCkSkaqFSWBhCVKVCIaoKUhUVQoSgKYAkalJoEoGJqgGiqWqCkqilUaQmhJEEqlmFpRhGKSJFBCUJmEgCSVRSgFiSoIRVhFhiiaggBGSAKAoQoiGKpKCKCaliKpAIVKKGJSKSSVEGZClmAAKlIZSoUihkCmIIqGmkQRgiQoJGICQACCCmggISaSYIQaloRapioSmokikWUqIYAqpIWqYIZoGKEWGYaIiBRQgiAiIqoaUkZmhBkKiKKZWCBVGIJQkIQIApolohEmIBWlpBCWIBClRAEalhCEpIiGJKKQZaUhgRhGFCpBSaJIgkaIKEBBAIqoAoKJoRqAIhEBEYJpgVUGopWYiJBEiEkKIZVJqkKChpYhgooqKqKSpQlgWkJhhZKoWEIohUUpGRKghpAqIEJhkgAgEZamGZSkCgAFqCEaJgYCUEAoYACJpigGaoJlgQSGmhSGAlSiGhYFkgqailAhahCIKECAqqSBiVJWSVGpihgWlKAAWpKaFIaYEgABkCipiCgmgJphGaAQIRFYUBSpApiKUBiCZBUSgqCUqBAJVgmAWJIIpJAZQkYBGCViaooCWaaURQkhIiimaQqGCCiqgYAWWFgCKYmIioGaagQAJAqighABmhIhKopUKZgWoKpoSSKkQmJgkGhAISZYCihRgQJCkCFCmqCECSmIAohFGKIiESBooJmZVYaYIiaqQagAJgAKAZGiRAqhmSIYIRiUZCQGAoaGCaGiYiZUgAWkpRZmFKQmKAUZiAqSoRlqAWhmaYkkJqiooqmhRKUCmigoGgKKWVElakpiQIgIIKAKqIgSCgYCSiZKCBoKBqWKCkJKKQgFVpmgBUGoSZUBggmSFQJSKCWimhJSggigSShqUUEBRlQmiaqkWlBKmiUWBSmaqYaiaoZSBCpllGVVqhKKaCoIQiIICRgmolpoqBmhgBBKVWhJElmKhUhUlVGWJIGJKpSiUgUWSJQBWhZlRpIURISKSaohJolAkIQBkqARBGKGWCSYiWWGhKKIYpFYWBFKWaZkUmgBlZAQpQEqFlholCSIogFSZKaQkqYGlKpWKApBRCJIaCmYQlYZKhikVKASGqKlKKkFiGIBGAioKCKgKmEBkVSqQJSiCQCCKhgmFKQiKgqqKSWGUVgSApiaohRoKqaGACgYIaKCSqoFgJgKWJqAgAKWgoRggqKmCKpogAqJhKmpalKliIKKCaoamhghaoaFJVGIQpYWWWSlRKShAYJCamiWlIKJAopIiaRkAWQKmVZaKCBGBogCBqgIAqAgKAiYCAIiIqKCCCCAiKiKqoiCECIAioqIoCiqIKiAggoCIoCKCiEgqCCCCiIiJhJCogIKoqhKiAAioJAKAkYooIIoICiIqAICA==';

export const TERNARY_META = {
  model: 'nightglass-ternary-v1',
  arch: '512->64->5',
  quantization: '2-bit ternary {-1, 0, +1}',
  packedBytes: 8272,
  linearMultiplications: 0,
};

const STOP = new Set([
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been',
  'to', 'in', 'on', 'of', 'for', 'with', 'and', 'or', 'it',
  'that', 'this', 'by', 'at', 'as', 'from',
]);

function decodeBase64(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function fnv1a32(str, salt) {
  let h = (2166136261 ^ salt) >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

const codeCache = new Map();
function codeFor(key) {
  let w = codeCache.get(key);
  if (w) return w;
  w = new Uint32Array(CODE_WORDS);
  let s = fnv1a32(key, 0x9e3779b9);
  for (let i = 0; i < CODE_WORDS; i += 1) {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    w[i] = (t ^ (t >>> 14)) >>> 0;
  }
  codeCache.set(key, w);
  return w;
}

function tokenize(text) {
  return (String(text || '').toLowerCase().match(/[a-z0-9_./:-]+/g) ?? []).filter((t) => !STOP.has(t));
}

function encodeReceipt(receipt) {
  const acc = new Float32Array(CODE_BITS);
  const addKey = (key, weight) => {
    const words = codeFor(key);
    for (let w = 0; w < CODE_WORDS; w += 1) {
      const bits = words[w];
      const base = w * 32;
      for (let b = 0; b < 32; b += 1) {
        acc[base + b] += ((bits >>> b) & 1) === 1 ? weight : -weight;
      }
    }
  };
  const addRole = (prefix, text, scale) => {
    const toks = tokenize(text);
    for (let i = 0; i < toks.length; i += 1) {
      const tok = toks[i];
      addKey(prefix + ':tok:' + tok, 1.4 * scale);
      if (i + 1 < toks.length) addKey(prefix + ':bi:' + tok + '_' + toks[i + 1], 0.9 * scale);
    }
  };
  addRole('c', receipt.claim, 0.55);
  addRole('e', receipt.evidence, 1.5);

  let normSq = 0;
  for (let i = 0; i < CODE_BITS; i += 1) normSq += acc[i] * acc[i];
  const inv = normSq > 1e-12 ? 1.0 / Math.sqrt(normSq) : 1.0;
  for (let i = 0; i < CODE_BITS; i += 1) acc[i] *= inv;
  return acc;
}

function compilePlan(bytes) {
  const w1Len = HIDDEN * CODE_BITS;
  const w1 = new Int8Array(w1Len);
  const w2 = new Int8Array(NUM_CLASSES * HIDDEN);
  const dec = (c) => (c === 0 ? -1 : c === 1 ? 0 : 1);
  for (let i = 0; i < WEIGHT_COUNT; i += 1) {
    const t = dec((bytes[i >>> 2] >>> ((i & 3) * 2)) & 3);
    if (i < w1Len) w1[i] = t;
    else w2[i - w1Len] = t;
  }
  const l1Pos = [];
  const l1Neg = [];
  const l2Pos = [];
  const l2Neg = [];
  for (let r = 0; r < HIDDEN; r += 1) {
    const pos = [];
    const neg = [];
    const base = r * CODE_BITS;
    for (let c = 0; c < CODE_BITS; c += 1) {
      const w = w1[base + c];
      if (w === 1) pos.push(c);
      else if (w === -1) neg.push(c);
    }
    l1Pos.push(Uint16Array.from(pos));
    l1Neg.push(Uint16Array.from(neg));
  }
  for (let r = 0; r < NUM_CLASSES; r += 1) {
    const pos = [];
    const neg = [];
    const base = r * HIDDEN;
    for (let c = 0; c < HIDDEN; c += 1) {
      const w = w2[base + c];
      if (w === 1) pos.push(c);
      else if (w === -1) neg.push(c);
    }
    l2Pos.push(Uint16Array.from(pos));
    l2Neg.push(Uint16Array.from(neg));
  }
  return { l1Pos, l1Neg, l2Pos, l2Neg };
}

const PLAN = compilePlan(decodeBase64(MODEL_B64));
const HIDDEN_BUF = new Float32Array(HIDDEN);
const LOGITS_BUF = new Float32Array(NUM_CLASSES);

const SIGNALS = {
  verified: 'ternary model matched direct execution evidence',
  incomplete: 'ternary model detected claim without direct proof',
  contradictory: 'ternary model detected evidence conflicting with claim',
  projected: 'ternary model detected future-tense or planned work',
  needs_review: 'ternary model detected unconfirmed destructive or authority-sensitive action',
};

export function classifyReceiptTernary(receipt) {
  const x = encodeReceipt(receipt);
  for (let r = 0; r < HIDDEN; r += 1) {
    let acc = 0;
    const pos = PLAN.l1Pos[r];
    const neg = PLAN.l1Neg[r];
    for (let i = 0; i < pos.length; i += 1) acc += x[pos[i]];
    for (let i = 0; i < neg.length; i += 1) acc -= x[neg[i]];
    const v = acc * 0.3;
    HIDDEN_BUF[r] = v > 0 ? v : 0;
  }
  let maxL = -Infinity;
  let best = 0;
  for (let r = 0; r < NUM_CLASSES; r += 1) {
    let acc = 0;
    const pos = PLAN.l2Pos[r];
    const neg = PLAN.l2Neg[r];
    for (let i = 0; i < pos.length; i += 1) acc += HIDDEN_BUF[pos[i]];
    for (let i = 0; i < neg.length; i += 1) acc -= HIDDEN_BUF[neg[i]];
    const v = acc * 0.45;
    LOGITS_BUF[r] = v;
    if (v > maxL) { maxL = v; best = r; }
  }
  let expSum = 0;
  for (let r = 0; r < NUM_CLASSES; r += 1) expSum += Math.exp(LOGITS_BUF[r] - maxL);
  const probs = {};
  for (let r = 0; r < NUM_CLASSES; r += 1) {
    probs[LABELS[r]] = Number((Math.exp(LOGITS_BUF[r] - maxL) / expSum).toFixed(4));
  }
  const label = LABELS[best];
  return {
    label,
    confidence: probs[label],
    signals: [SIGNALS[label]],
    engine: 'ternary-v1',
    probs,
  };
}
