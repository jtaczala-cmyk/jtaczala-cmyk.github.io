/* STOP60 – Kode / Kod / Code: free in-game codes (daily code + special codes).
   Client-side only: codes are checked against salted SHA-256 hashes for a date window,
   rewards live in localStorage on this device. The homepage can show today's daily code.
   API (window.S60Kody):
     redeem(code) -> Promise<{ok, key, reward?}>   key: ok|used|bad|empty|full
     lives() / useLife(game) / hat() / hatOn() / setHatOn(bool)
     mount(el, {lang: fn|string, game?})            small code field + inventory
     offerLife({lang, game, onYes, onNo})           "use an extra life?" dialog
     drawHat(ctx, cx, cy, w)                        gold hat for Magic, canvas helper
     on(fn)                                         change listener
   Extra-life runs must not be sent to leaderboards (games skip result()). */
(function(){
"use strict";
/*DATA-START*/
var DATA = {"v":1,"dr":{"life":1,"hat":1},"d":{"2026-11-19":"5f59dbe4766594d20c2a22c47055ceec69d58596e356d1a3d218b53340d276ee","2026-11-20":"cfcf2ba18504e363239db8d656335b9f23d4c0bfffa9c5cb93d29f00da300d23","2026-11-21":"4bab25be8583b8009f7a2bf6181b315cf4648d9297cc6b7a4b9bd1b2f1388561","2026-11-22":"c232fb1040bb58374127a98d04e3274b02d0df6a7793fc1657415cec99c4ffd3","2026-11-23":"8e4457a5d2abab348012da1b21f0535deb127cb4af6f36f497af45326035bac0","2026-11-24":"ed1b232396c492ecfdbd23b4757d6c88f7efbd54217209eb31c135c66e5df076","2026-11-25":"f70e39aef2b6386c7c302bee358d0e3dabd91c6f2d9cb2553ba0571e6ab5d8fa","2026-11-26":"dd918cc896d2922a67127c243ca0b3f4026fb367ec25f38a419f27fc95fcd40c","2026-11-27":"64fa7fc43f9ee91b2083efaf57f116f5b6f781514a9e255d1bc1b635922ad2d1","2026-11-28":"e01dfd2de2ad635e30edee55e35fbee3507cebf49007f2d74913d49a4a25112b","2026-11-29":"713b670ae71671629f08275b22c019926ca4fef288254a7ae8680fac21d513c8","2026-11-30":"68124f149fb01bed9c070a38cb9f27bf9fd17376c694137a6e6968979f72ce79","2026-12-01":"c961417d0f0a69f5c466b0a1d61a92d9179c70cd358a1f2d13d49e83e5150a7e","2026-12-02":"3b8f7e1917cebcb899a7f05a245566228e14e2439aa4aa737e6df2b823dc41bb","2026-12-03":"70f76863af9226cbd860ed4cc399ddc475f52b2f8f80e9d7ecb127df9a4c0ca6","2026-12-04":"47d59a0389acfbbb6aa643dc5832b0067cde1a71e4a200e6bc52607495590124","2026-12-05":"3a73fa89a166fad007effe380b655fe44a1fb0bd5156ce4b0eb4a70d6db0b34d","2026-12-06":"59d1120bf944b876678ea134218af144d4366d66575be851a1c40a1bcb73ee9b","2026-12-07":"47f2d88f25dc6fba631e4e996d9d09fb4799ad321a19a413f518d741909df3c8","2026-12-08":"7704403d602a38a5c7fd9c0d27c38a973f657af3ffa1e451034349288e9996af","2026-12-09":"fce08cfeac68ca5841bf63d28d98859fcee90370fc7b28aa2d5bdc400f584083","2026-12-10":"f5589026ac6866d5ae9bd90a4bc0fe89b5d46626c17b0809777e85006edeaead","2026-12-11":"5130b69e7e1c022e6ab83a4cbdd68607637cd00a5a8950f64cfd7064799ab65a","2026-12-12":"ae35b8d60aeef7c73de82459372a6cfacb6da3ffba19c1572aa46b12afaa484e","2026-12-13":"a9f53527b16bf14aae8a6befc3d8de7afcc7ea1579510c2b023532333721d5ca","2026-12-14":"9599cacbef0d740e23ed3995a0a327d55ed29f3b18c11814d02b45fc118daeee","2026-12-15":"3c0bc3a4e64011a582f7ff24d1759d3048f59d8a835397531c03c6d595ac5a26","2026-12-16":"e9dbf92fe8e8beacd28432ba41e32e851b633c442417367e33a898342b0158aa","2026-12-17":"8b93c77060e5c3376a06cebd8559c19ac5e3445f92b2c0239ff806549dce01e0","2026-12-18":"77e66f4ac8d9acd195066d5e4f39174ed3741a4c4b71fc811c6369a78bc88eaf","2026-12-19":"be5b03fb1b675adaef9f1e35fdbe42f36b7fc055addee95bf256c2dc975fcad3","2026-12-20":"d147fbfbd0bf5a9c27db539f5ced2e57be009ceb9f8d87da3bae071132e2be12","2026-12-21":"4dcaa76e5fc735719cc2727860a3352b23ad647c1a90cc96421f99f8a00d86ac","2026-12-22":"f6745df0b923d1790c7e429dfde4bb6367873aca5968e986a6d568f33cc4f362","2026-12-23":"289eb95f92068270b54bfff63802b87d86fd63a6bd468448bced85c398656cbb","2026-12-24":"78a23a8637d018f038146f4af3a4e3f0d20445f8113b0e7770b3e54be32901ae","2026-12-25":"3894dc069617b17a6cdfa0f8b37822d08929e01dae80a835c2617577d1c7d2c8","2026-12-26":"5b8dbdae17d09c2cc76e6ef7edf305ef551e207e642ebc5822c3ffa73c83e1bc","2026-12-27":"73062b92407725f083b1ee2b1a85aa934eb6c051fbb6e2e65c97ffd3820f1fdb","2026-12-28":"c97111336f75f782fb3a313678f1c9170e222a4c2e2b92150ebd0268488e422e","2026-12-29":"a1482f60c60fc51dd7cf155a83a66bba6bd066422e8de91906c66f4647e1f58c","2026-12-30":"ebee6d98b0383088129355711a77a6fcd44e64b304c0b343e48e22af34a49a54","2026-12-31":"78927a92b4bd84ca13b46bcc7d7021ffba595131b9400545ec2ceea1d1e62db0","2027-01-01":"4002e84bbc1aad7ec201b908fdb99582cf9b75ae1b72ede7db7835ab837c4a04","2027-01-02":"0d2d0244b5ac8c84dca2a998edb33357ad4441f62d49dc23df8337495bca55d7","2027-01-03":"4c4e7319b61166b3a35997d93fdcc9d53c4473a610b75e3f6ab0bc5672d2dfc8","2027-01-04":"16b0774547382fa8d7d672ef331ce9adfc377f2e1e53ddf73626f5c8c591c64f","2027-01-05":"55377e24f3808f18d5f80dc1ea76fb3f53777876a6aa065477a8fe8ac200795f","2027-01-06":"56c1caa7695919692b3e07d2f7c7179ebab0a8df084fd1d72cecef1a5b6e082a","2027-01-07":"6b73c4bd99288ab6e1bd5024c90d106112c1bf34de8431d6d6a9423ba4f9dd5e","2027-01-08":"d878bb2f17aa6576fab7123dd879e10f640370f3b7313e986c66d4e5aaaba59d","2027-01-09":"2a25a836f23ef411468aa67835f009702cd2852f06eda4396242493ed5581a89","2027-01-10":"f89f6f9ffb246ddf26df02c51e2d6b7df152145581aff2efbf863250eea53827","2027-01-11":"9ba6012308ed51575d10e940dc61abc46ca2ce72bca26b335a6bd8af91c05dad","2027-01-12":"477de2962a91572d534e71e5bc882cd3d909c8b3530ccd2cb38fc8a7e89a6e48","2027-01-13":"7db16eae83bd9f32e1eba0bc12636fe140eae0bbf95637ef9e0199f441329b61","2027-01-14":"4d2aba6927a3b489ea30642280c40f96222b644abcaff0aa1bd6c10927857df9","2027-01-15":"9e8f52f9cf9bb166e6274d4d0c01eaf951ad02a4830ca2b1e3353c74ed343708","2027-01-16":"5c18afd90b0ae2a02bb21a4a93d1a231c33c0200924ee1a974980183f288f8fb","2027-01-17":"bb212c1560312157e49283a9852c2a7c1f37828e4045d414b05931d08667ed7d","2027-01-18":"7bb8240811a0aea599833c2aba0103f21d33573629021259861eb9b0204fa20b","2027-01-19":"ec8c25ae5af4137b1bb3770b22e921bd288b00f70e0a9094a070dd91b1b9e991","2027-01-20":"fb03c45180f34d4d66c18d7afeb69a3e7a64bca9703be881d041e8e8da19c116","2027-01-21":"e0b8375a358d8f74b04e37ec918601eaba31e6882554622fdcfe4f0285826b02","2027-01-22":"48eefa3700d06e639b6f08fc10648f5f251f9580a05f2b57984cee98a2bddf22","2027-01-23":"6e31a21cb5fd0366ad156faa66a9f08266986616f2cd2832322d8b23b43eca3a","2027-01-24":"ec3828b27b0a4b765d5701907c982e5684aca2de55703c4a7edf0d022247a717","2027-01-25":"6df7b0788b709f9c151a307fe77ab6941e912092ee99ad83b38c24544a77c8ca","2027-01-26":"c35a8de5bf99b78b675558dae486741906ace9b26ee1f91e0202a0ead136cd2a","2027-01-27":"0eb10cb1b6b0920b3de2b25bf380f494da8437c6b32c69f78510eb36b4c44645","2027-01-28":"68dff9efecb1ffad498057af5e2c129479c1ed8160c36c717a96872c9b53e455","2027-01-29":"7c13184ebae20a7e2517c48a5d2e35d95f9d9445469152498ebc5eb6a7ee1e31","2027-01-30":"3f5aca6ff7ca7032d11405e14f9845d1d8d854cd94fc2406dccd5b12095d916d","2027-01-31":"fd6f292eccddd8e67eb14534119abd2be69e39e7d73a9e99cfd7bb04397c4b76","2027-02-01":"fdc0dd035ae07ddc324e590a5a99eb5b68938aa5bf3d8fc79555455eea22a1cb","2027-02-02":"602bf4e56022e6a5de9619f6a0de405a55b06f8b039e968d17d9925287b6c427","2027-02-03":"91c6e9e14f360b3cf1188a130a24dc0c7904d4a5a4596664a9662703c75c146d","2027-02-04":"a79524d0271e9e1c084a302a00f927a723d30ed717465d6122643e2d33cb77c4","2027-02-05":"67a2aeec99e7f9d2d607d4b640e6fb8ce704a06a7ee721510eca7d2720696aa5","2027-02-06":"01bcb64ec8d3d54a51e23abaab32839d698a83a4dff18d88aee6bd34d5f00a9a","2027-02-07":"abf26ed54891410568019cf6bceec61046acd7c0e578303757ec852b0eda4d62","2027-02-08":"8ad1803f09471b8d34aa7153c55f2aafd754cc764cec016c39c47f1a9f47e46e","2027-02-09":"7c1a5f1d51e2bfc6b60fa5bbc752c9ea5124270d22d37ea6b41404a68dd36b34","2027-02-10":"8ca228dc30d29c84ff8899ac346d2b0a394ec64b5357579ea1e8f40de4a50266","2027-02-11":"0309785d3fa7eb22f18fe7b4f2a503d837dca10edda6b42bc47edd916fd905c8","2027-02-12":"04026663e2705ae4dac538904dfb481feb3cbb8ede052ae7f7719b9bf81cf527","2027-02-13":"95a05f8345e531ba38dd053b5e76be0b96757a21087e4e8ea0854f28561c1bed","2027-02-14":"dea11cdd8a96a5a523d0c577b49c267f0e71c09bd70ff0dbb76459e54a8a13a5","2027-02-15":"e38380df4de181632a1c5b5d865e5bf386ffd36e07be56317e1707a53b1e9658","2027-02-16":"26960d2c8361889bfda1632d046c85a36ad1e642ee7e25075791aaa8668d8f62","2027-02-17":"fd241b689971a82310af73a05a6b22b1d61fcfacec58b80399b7b1633284c921","2027-02-18":"f803af96ca6d5cb75fef5205be128b83a79f8cf02a781c02f4f439c50beefa20","2027-02-19":"d4b32c753be77c86f6bd31b937e349a96c8a9782f47820917abce2f86490e3a2","2027-02-20":"35bfc5ff4ebeca7d14d055af03d3275d6ab5d20b891119b512310e0944b49c92","2027-02-21":"fb40e4220106fe1b817e9b176c12730d1e7152967e4b575516816a44ace18204","2027-02-22":"d909f0372ba6dbeed89d5959ef6db0d0ca8ac16be2b9fd8e19916e2db6c14877","2027-02-23":"ed496c696292d37f0c93571971bce10fa6ee4c0f875927eba612eae8ea8ae1e9","2027-02-24":"29e79307e81d7a565b6116dc58eafa769655c75c565202e5806c191bcd362b1a","2027-02-25":"6475e794322f1857b76d3fe0d218ff1f2ae0f9573023ac282de8c18693dab88b","2027-02-26":"3667c7278466ddc0152c7a081f021067847e307244aa1f334ad904fc842aff90","2027-02-27":"42edfd70f42c54a87be970c7462ac3a38fc31dfb8bb478253e66fe3102ca66be","2027-02-28":"de29724b74c9e9c7c84350ee0ca54444e69fb5c3f7a47af52a7c33d4f94c1376","2027-03-01":"ca16348dc8be0bae0ac390e2c39a05c0deb652d28ce770da02d2cf5981bb3fdf","2027-03-02":"b4e08cb6eab01a964784f9bfee45af7c6f01f26e3f68e9b61e7413a547e710a8","2027-03-03":"8811deddbe5189a0a251956c0823bafd9664fcb826fb2ef046594725e46531c9","2027-03-04":"ff58d9268edf63ce94a2aa1d45920ac64668fd2b30c29adb3a55552f72a13a95","2027-03-05":"f936f8002d310ca9c12d7a9e0d3de2b9adc54a489e0599c6dfdb7681c8146ca0","2027-03-06":"e9540082014970732a03124b9df28254730f40563ff416284dd26818bae8aa75","2027-03-07":"9e9f588dad0661ca78e9c449a9d7fd9968d347a45a206bb96404ec51e934e688","2027-03-08":"6f098d9cc0e1a3aff3555439e21a20ca76af1e68e77da9817574a227d69629e6","2027-03-09":"fd7e776f75c1a24b17f27d56bc7affe60743b77a607382ca48d510f1bbc87c51","2027-03-10":"965decc4a504abf42738a0bbcd8d40ac2a4ac458008d028eea5655a7fe158489","2027-03-11":"2445fb26facaf3cc31a5667aa16ca38e13ebf5572ce312eb155c6523ad32b119","2027-03-12":"8bdd436c1c865f90db6b9bff3fc919b563eebcdc16254b0b4e8d5dc6b005b128","2027-03-13":"9024431176850d070f72c45b10ab13430ae7970c6426ffb0194527c08d58edaf","2027-03-14":"f1ed1e4b5c87118ad4f639c04c0b226443196f2a256097b13dac2ffcd602bec4","2027-03-15":"90a900628a821d0962992ac8df17dd613a58130adc5be52d40572e50c74f47d9","2027-03-16":"4154acaf1de5fb174755ce0efaa49711d01491deadd95b2ef08d486cf6eff064","2027-03-17":"cf1b2e6981aa4de7388185ae738c9e65000a66dcc3606ec0a484562e89e0bc43","2027-03-18":"7f244a2f411be272b0f2b779a68e176331b4408c806c747228252fa11aa1af33"},"s":[{"h":"6e492a7a7de09960d87e14b5188197dba7bcf1880fd7e54af1bfee2b09b81d9f","from":"2026-11-21","to":"2027-12-31","r":{"hat":1}},{"h":"8f32b0fc7091c63f7190259f59d36e0a031c3cbdc03529da18d0cb05fc2ade56","from":"2026-11-21","to":"2027-12-31","r":{"life":1,"hat":1}}]};
/*DATA-END*/
/*PLAIN-START*/
var PLAIN = {"2026-11-19":"KURV249","2026-11-20":"KOMET629","2026-11-21":"KAKE638","2026-11-22":"KOMET274","2026-11-23":"SKJERF797","2026-11-24":"KAKE693","2026-11-25":"STJERNE357","2026-11-26":"NOSTE442","2026-11-27":"POTE477","2026-11-28":"MJAU998","2026-11-29":"MAGIC423","2026-11-30":"MORMOR777","2026-12-01":"TOPP822","2026-12-02":"POTE326","2026-12-03":"KAKE363","2026-12-04":"MORMOR853","2026-12-05":"UFO675","2026-12-06":"STJERNE238","2026-12-07":"MAGIC989","2026-12-08":"POTE599","2026-12-09":"TOPP366","2026-12-10":"UFO899","2026-12-11":"STJERNE445","2026-12-12":"POTE556","2026-12-13":"KAKE332","2026-12-14":"KANEL498","2026-12-15":"MAGIC927","2026-12-16":"VOTT522","2026-12-17":"KOMET638","2026-12-18":"MORMOR984","2026-12-19":"KAKE738","2026-12-20":"SKJERF443","2026-12-21":"MAGIC932","2026-12-22":"UFO962","2026-12-23":"TOPP887","2026-12-24":"KURV826","2026-12-25":"UFO677","2026-12-26":"STJERNE945","2026-12-27":"UFO282","2026-12-28":"STJERNE284","2026-12-29":"VOTT655","2026-12-30":"POTE643","2026-12-31":"TOPP847","2027-01-01":"SKJERF496","2027-01-02":"NOSTE584","2027-01-03":"KAKE346","2027-01-04":"VOTT754","2027-01-05":"KAKE245","2027-01-06":"KOMET445","2027-01-07":"LUE786","2027-01-08":"MAGIC484","2027-01-09":"VOTT644","2027-01-10":"KANEL244","2027-01-11":"KURV556","2027-01-12":"MORMOR688","2027-01-13":"MAGIC747","2027-01-14":"POTE564","2027-01-15":"KANEL442","2027-01-16":"SKJERF822","2027-01-17":"POTE592","2027-01-18":"KURV747","2027-01-19":"POTE793","2027-01-20":"KAKE256","2027-01-21":"STJERNE987","2027-01-22":"SKJERF245","2027-01-23":"POTE322","2027-01-24":"KOMET596","2027-01-25":"GARN462","2027-01-26":"KAKE347","2027-01-27":"LUE597","2027-01-28":"MJAU379","2027-01-29":"POTE582","2027-01-30":"NOSTE573","2027-01-31":"POTE932","2027-02-01":"KANEL328","2027-02-02":"STJERNE424","2027-02-03":"KOMET665","2027-02-04":"VOTT243","2027-02-05":"NOSTE428","2027-02-06":"VOTT996","2027-02-07":"STJERNE692","2027-02-08":"SKJERF378","2027-02-09":"MAGIC298","2027-02-10":"KANEL832","2027-02-11":"SKJERF598","2027-02-12":"MJAU794","2027-02-13":"MORMOR484","2027-02-14":"MAGIC479","2027-02-15":"VOTT287","2027-02-16":"GARN247","2027-02-17":"MAGIC486","2027-02-18":"SKJERF629","2027-02-19":"STJERNE826","2027-02-20":"MAGIC784","2027-02-21":"KOMET439","2027-02-22":"TOPP855","2027-02-23":"POTE665","2027-02-24":"SKJERF998","2027-02-25":"MAGIC567","2027-02-26":"KURV654","2027-02-27":"MJAU674","2027-02-28":"VOTT545","2027-03-01":"MORMOR929","2027-03-02":"MAGIC564","2027-03-03":"MORMOR968","2027-03-04":"SKJERF327","2027-03-05":"UFO748","2027-03-06":"KOMET463","2027-03-07":"UFO576","2027-03-08":"POTE827","2027-03-09":"KAKE274","2027-03-10":"UFO533","2027-03-11":"NOSTE362","2027-03-12":"KAKE777","2027-03-13":"MORMOR686","2027-03-14":"MJAU879","2027-03-15":"KANEL286","2027-03-16":"UFO493","2027-03-17":"NOSTE396","2027-03-18":"MJAU932"};
/*PLAIN-END*/
var KEY = "s60kody.v1", MAXL = 3, ls = [];
var TX = {
  no: {btn: "🎁 Kode", title: "Har du en kode?", ph: "Skriv koden", ok: "OK", hint: "Nye koder deles på stop60.no på Facebook.",
    okLife: "Koden virket! +1 ekstra liv ❤️", okHat: "Koden virket! Magic har fått gullhatt 🎩", okBoth: "Koden virket! +1 ekstra liv og gullhatt til Magic 🎩❤️",
    used: "Denne koden er allerede brukt på denne enheten", bad: "Ukjent eller utløpt kode", empty: "Skriv inn en kode først", full: "Du har allerede maks ekstra liv (3)",
    lives: "Ekstra liv", hatL: "Gullhatt", on: "på", off: "av", freeOnly: "Ekstra liv brukes i fritt spill – dagens utfordring er lik for alle.",
    q: "Bruke et ekstra liv?", qSub: "Ekstra liv igjen: {n}. Runden fortsetter, men teller ikke på topplisten.", yes: "❤️ Ja, fortsett", no: "Nei takk", flag: "Runde med ekstra liv – ikke sendt til topplisten", rev: "Magic hjalp deg – fortsett! ❤️",
    copy: "Kopier kode", copied: "Kopiert!", valid: "Gjelder {d} · ny kode ved midnatt Europe/Oslo"},
  pl: {btn: "🎁 Kod", title: "Masz kod?", ph: "Wpisz kod", ok: "OK", hint: "Nowe kody pojawiają się na stop60.no na Facebooku.",
    okLife: "Kod działa! +1 dodatkowe życie ❤️", okHat: "Kod działa! Magic dostał złoty kapelusz 🎩", okBoth: "Kod działa! +1 dodatkowe życie i złoty kapelusz dla Magica 🎩❤️",
    used: "Ten kod został już użyty na tym urządzeniu", bad: "Nieznany lub wygasły kod", empty: "Najpierw wpisz kod", full: "Masz już maksimum dodatkowych żyć (3)",
    lives: "Dodatkowe życia", hatL: "Złoty kapelusz", on: "wł.", off: "wył.", freeOnly: "Dodatkowe życie działa w grze swobodnej – wyzwanie dnia jest równe dla wszystkich.",
    q: "Użyć dodatkowego życia?", qSub: "Pozostałe dodatkowe życia: {n}. Gra toczy się dalej, ale wynik nie trafi do rankingu.", yes: "❤️ Tak, gram dalej", no: "Nie, dziękuję", flag: "Gra z dodatkowym życiem – wynik nie trafił do rankingu", rev: "Magic pomógł – graj dalej! ❤️",
    copy: "Kopiuj kod", copied: "Skopiowano!", valid: "Ważny {d} · nowy kod o północy czasu Oslo"},
  en: {btn: "🎁 Code", title: "Got a code?", ph: "Enter code", ok: "OK", hint: "New codes are shared on stop60.no on Facebook.",
    okLife: "Code accepted! +1 extra life ❤️", okHat: "Code accepted! Magic got a gold hat 🎩", okBoth: "Code accepted! +1 extra life and a gold hat for Magic 🎩❤️",
    used: "This code was already used on this device", bad: "Unknown or expired code", empty: "Type a code first", full: "You already have the max extra lives (3)",
    lives: "Extra lives", hatL: "Gold hat", on: "on", off: "off", freeOnly: "Extra lives work in free play – the daily challenge is the same for everyone.",
    q: "Use an extra life?", qSub: "Extra lives left: {n}. The run continues but won't go to the leaderboard.", yes: "❤️ Yes, continue", no: "No thanks", flag: "Extra-life run – not sent to the leaderboard", rev: "Magic helped you – keep going! ❤️",
    copy: "Copy code", copied: "Copied!", valid: "Valid {d} · new code at midnight Europe/Oslo"}
};
function L(lang){ var l = typeof lang === "function" ? lang() : lang; return TX[l] || TX[(document.documentElement.dataset.lang || "no")] || TX.no; }
function load(){ var s; try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch(e){} s = s || {}; s.used = s.used || {}; s.lives = s.lives | 0; s.hat = !!s.hat; s.hatOn = s.hatOn !== false; s.log = s.log || []; return s; }
var S = load();
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} ls.forEach(function(f){ try { f(S); } catch(e){} }); }
addEventListener("storage", function(e){ if (e.key === KEY){ S = load(); ls.forEach(function(f){ try { f(S); } catch(x){} }); } });
function norm(c){ return String(c || "").toUpperCase().replace(/Æ/g, "AE").replace(/Ø/g, "O").replace(/Å/g, "A").replace(/[^A-Z0-9]/g, ""); }
function ymd(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function osloKey(d){
  try {
    var p = {};
    new Intl.DateTimeFormat("en-GB", {timeZone: "Europe/Oslo", year: "numeric", month: "2-digit", day: "2-digit"}).formatToParts(d || new Date()).forEach(function(x){ if (x.type !== "literal") p[x.type] = x.value; });
    if (p.year && p.month && p.day) return p.year + "-" + p.month + "-" + p.day;
  } catch(e){}
  return ymd(d || new Date());
}
function shiftIso(iso, days){
  var p = String(iso || "").split("-");
  var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + days));
  return dt.getUTCFullYear() + "-" + String(dt.getUTCMonth() + 1).padStart(2, "0") + "-" + String(dt.getUTCDate()).padStart(2, "0");
}
/* Daily codes rotate at midnight Europe/Oslo, matching the hash date window. */
function todayKey(){ return osloKey(new Date()); }
function dailyCode(){ var d = todayKey(); return (PLAIN && PLAIN[d] && DATA.d[d]) ? PLAIN[d] : ""; }
function showDate(iso, lang){
  var p = String(iso || "").split("-"); if (p.length !== 3) return iso;
  if (lang === "en") return p[2] + "/" + p[1] + "/" + p[0];
  return p[2] + "." + p[1] + "." + p[0];
}
function copyText(text){
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function(){ return true; }, fallback);
  return Promise.resolve(fallback());
  function fallback(){
    try {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select();
      var ok = document.execCommand("copy"); ta.remove(); return ok;
    } catch(e){ return false; }
  }
}
function hex(buf){ return Array.prototype.map.call(new Uint8Array(buf), function(b){ return b.toString(16).padStart(2, "0"); }).join(""); }
function sha(s){ return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(hex); }
function count(p){ try { window.goatcounter && goatcounter.count && goatcounter.count({path: p, title: p, event: true}); } catch(e){} }
function grant(rw){ var gotL = 0, gotH = false; if (rw.life){ var n = Math.min(MAXL, S.lives + rw.life); gotL = n - S.lives; S.lives = n; } if (rw.hat && !S.hat){ S.hat = true; S.hatOn = true; gotH = true; } else if (rw.hat) gotH = true; return {life: gotL, hat: gotH}; }
function redeem(code){
  var c = norm(code); if (!c) return Promise.resolve({ok: false, key: "empty"});
  if (!(window.crypto && crypto.subtle)) return Promise.resolve({ok: false, key: "bad"});
  var today = todayKey(), days = [-1, 0, 1].map(function(k){ return shiftIso(today, k); });
  var jobs = days.map(function(d){ return DATA.d[d] ? sha("s60kody|d|" + d + "|" + c).then(function(h){ return h === DATA.d[d] ? {id: "d:" + d, rw: DATA.dr || {life: 1, hat: 1}} : null; }) : Promise.resolve(null); });
  jobs.push(sha("s60kody|s|" + c).then(function(h){ for (var i = 0; i < DATA.s.length; i++){ var x = DATA.s[i]; if (x.h === h && (!x.from || today >= x.from) && (!x.to || today <= x.to)) return {id: "s:" + h.slice(0, 16), rw: x.r}; } return null; }));
  return Promise.all(jobs).then(function(rs){
    var m = rs.filter(Boolean)[0]; if (!m){ count("kody-bad"); return {ok: false, key: "bad"}; }
    if (S.used[m.id]) return {ok: false, key: "used"};
    if (m.rw.life && !m.rw.hat && S.lives >= MAXL) return {ok: false, key: "full"};
    var g = grant(m.rw); S.used[m.id] = Date.now(); S.log.push([m.id, Date.now()]); if (S.log.length > 50) S.log = S.log.slice(-50); save();
    count("kody-ok-" + m.id.split(":")[0]);
    return {ok: true, key: g.life && g.hat ? "okBoth" : g.hat ? "okHat" : "okLife", reward: g};
  });
}
function useLife(game){ if (S.lives <= 0) return false; S.lives--; S.log.push(["life:" + (game || "?"), Date.now()]); save(); count("kody-life-" + (game || "game")); return true; }
var CSS = ".s6k{margin:8px auto 2px;max-width:340px;text-align:center}.s6k-b{font-size:.95rem;padding:7px 14px}.s6k-f{display:flex;gap:6px;justify-content:center;margin:6px 0 4px}" +
  ".s6k-f input{font:inherit;font-size:1.05rem;letter-spacing:.06em;text-transform:uppercase;width:13.5ch;padding:8px 10px;border-radius:12px;border:1px solid rgba(242,193,78,.6);background:rgba(0,0,0,.25);color:inherit;text-align:center}" +
  ".s6k-f input::placeholder{letter-spacing:0;text-transform:none;font-size:.95rem;opacity:.7}.s6k-f button{padding:8px 14px}.s6k-t{font-weight:700;margin:4px 0 0}.s6k-m{min-height:1.3em;font-size:.92rem;margin:2px 0}.s6k-m.ok{color:#7FD49A}.s6k-m.er{color:#FF9FB2}" +
  ".s6k-i{font-size:.92rem;margin:4px 0;display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap}.s6k-i button{padding:3px 10px;font-size:.85rem}.s6k-h{font-size:.8rem;opacity:.75;margin:2px 0 0}" +
  ".s6k-o{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(10,4,12,.55)}.s6k-o[hidden]{display:none}" +
  ".s6k-p{width:min(88vw,340px);border-radius:20px;padding:18px 16px;text-align:center;background:linear-gradient(180deg,#4a2a40,#2a1626);color:#FFF4E6;border:1px solid rgba(242,193,78,.55);box-shadow:0 10px 40px rgba(0,0,0,.5)}" +
  ".s6k-p h3{color:#F2C14E;font-size:1.3rem;margin:4px 0 6px}.s6k-p p{margin:0 0 12px;font-size:.95rem}.s6k-p .s6k-r{display:flex;flex-direction:column;gap:8px}.s6k-p button{font-size:1.05rem;padding:10px}" +
  ".s6k-day{margin:8px 0 6px;padding:10px;border-radius:14px;background:rgba(0,0,0,.22);border:1px solid rgba(242,193,78,.4)}" +
  ".s6k-code{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap}" +
  ".s6k-code b{font:800 1.35rem/1.1 ui-monospace,Menlo,Consolas,monospace;letter-spacing:.08em;color:#F2C14E}" +
  ".s6k-copy{min-height:40px;padding:8px 12px;border-radius:12px;cursor:pointer}" +
  ".s6k-valid{margin:6px 0 0;font-size:.82rem;opacity:.9}";
function css(){ if (document.getElementById("s6k-css")) return; var st = document.createElement("style"); st.id = "s6k-css"; st.textContent = CSS; document.head.appendChild(st); }
function mount(el, o){
  o = o || {}; css(); var box = document.createElement("div"); box.className = "s6k"; el.appendChild(box);
  var open = !!o.open;
  var mk = "", mc = "";
  function paint(){
    var t = L(o.lang), msg = mk ? t[mk] : "", cls = mc;
    var lang = typeof o.lang === "function" ? o.lang() : (o.lang || document.documentElement.dataset.lang || "no");
    var day = todayKey(), code = o.daily ? (box.getAttribute("data-daily-code") || "") : "";
    var dailyHtml = "";
    if (o.daily && code) {
      dailyHtml = '<div class="s6k-day"><div class="s6k-code"><b class="s6k-plain">' + code + '</b><button type="button" class="s6k-copy">' + t.copy + '</button></div><p class="s6k-valid">' + t.valid.replace("{d}", showDate(day, lang)) + '</p></div>';
    } else if (o.daily) {
      dailyHtml = '<div class="s6k-day"><p class="s6k-valid">' + t.valid.replace("{d}", showDate(day, lang)) + '</p></div>';
    }
    box.innerHTML = dailyHtml + (open ? '<p class="s6k-t">' + t.title + '</p><form class="s6k-f"><input maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="' + t.btn.replace(/^\S+\s/, "") + '" placeholder="' + t.ph + '"><button type="submit">' + t.ok + '</button></form><p class="s6k-m ' + (cls || "") + '">' + (msg || "") + '</p>' : '<button type="button" class="s6k-b">' + t.btn + '</button>') +
      ((S.lives || S.hat) ? '<div class="s6k-i">' + (S.lives ? '<span>❤️ ' + t.lives + ': <b>' + S.lives + '</b></span>' : "") + (S.hat ? '<span>🎩 ' + t.hatL + ' <button type="button" class="s6k-hb">' + (S.hatOn ? t.on : t.off) + '</button></span>' : "") + '</div>' : "") +
      (open && (o.hint !== false || (S.lives && o.game)) ? '<p class="s6k-h">' + (S.lives && o.game ? t.freeOnly + " " : "") + (o.hint !== false ? t.hint : "") + '</p>' : "");
    var b = box.querySelector(".s6k-b"); if (b) b.onclick = function(){ open = true; paint(); var i = box.querySelector("input"); i && i.focus(); };
    var hb = box.querySelector(".s6k-hb"); if (hb) hb.onclick = function(){ setHatOn(!S.hatOn); };
    var cp = box.querySelector(".s6k-copy"); if (cp) cp.onclick = function(){
      copyText(code).then(function(ok){ if (!ok) return; cp.textContent = t.copied; setTimeout(function(){ cp.textContent = t.copy; }, 1600); });
    };
    var f = box.querySelector("form"); if (f) f.onsubmit = function(ev){ ev.preventDefault(); var v = f.querySelector("input").value; redeem(v).then(function(r){ mk = r.key; mc = r.ok ? "ok" : "er"; paint(); if (!r.ok){ var i = box.querySelector("input"); if (i){ i.value = v; } } }); };
  }
  paint();
  function revealDaily(){
    if (!o.daily) return;
    var day = todayKey(), guess = dailyCode();
    if (!guess || !(window.crypto && crypto.subtle) || !DATA.d[day]){ box.removeAttribute("data-daily-code"); paint(); return; }
    sha("s60kody|d|" + day + "|" + guess).then(function(h){
      if (h === DATA.d[day]) box.setAttribute("data-daily-code", guess);
      else box.removeAttribute("data-daily-code");
      paint();
    });
  }
  revealDaily();
  var sub = function(){ var i = box.querySelector("input"), v = i ? i.value : "", f = document.activeElement === i; paint(); var j = box.querySelector("input"); if (j){ j.value = v; if (f) j.focus(); } };
  ls.push(sub); return {relabel: sub, el: box};
}
var ov = null;
function offerLife(o){
  css(); var t = L(o.lang);
  if (!ov){ ov = document.createElement("div"); ov.className = "s6k-o"; ov.hidden = true; document.body.appendChild(ov); }
  ov.innerHTML = '<div class="s6k-p" role="dialog" aria-modal="true"><div style="font-size:2rem">🐈❤️</div><h3>' + t.q + '</h3><p>' + t.qSub.replace("{n}", S.lives) + '</p><div class="s6k-r"><button type="button" class="s6k-y">' + t.yes + '</button><button type="button" class="s6k-n">' + t.no + '</button></div></div>';
  ov.hidden = false;
  ov.querySelector(".s6k-y").onclick = function(){ ov.hidden = true; if (useLife(o.game)) o.onYes && o.onYes(); else o.onNo && o.onNo(); };
  ov.querySelector(".s6k-n").onclick = function(){ ov.hidden = true; o.onNo && o.onNo(); };
}
function setHatOn(b){ S.hatOn = !!b; save(); }
/* gold top hat drawn in Magic's head space: cx = centre, cy = brim line, w = brim width */
function drawHat(c, cx, cy, w){
  var h = w*.62, cw = w*.62; c.save(); c.translate(cx, cy); c.rotate(-.12);
  var g = c.createLinearGradient(-cw/2, 0, cw/2, 0); g.addColorStop(0, "#B8860B"); g.addColorStop(.45, "#FFE27A"); g.addColorStop(1, "#C9961E");
  c.fillStyle = g; c.beginPath(); c.roundRect(-cw/2, -h, cw, h, w*.06); c.fill();
  c.fillStyle = "#7A3BB0"; c.fillRect(-cw/2, -h*.32, cw, h*.2);
  c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, w/2, w*.13, 0, 0, 6.2832); c.fill();
  c.strokeStyle = "rgba(120,80,0,.6)"; c.lineWidth = Math.max(.6, w*.03); c.stroke();
  var tw = .6 + .4*Math.sin(performance.now()/260); c.fillStyle = "rgba(255,255,255," + tw + ")";
  var sx = cw*.22, sy = -h*.72, r = w*.11; c.beginPath(); c.moveTo(sx, sy - r); c.lineTo(sx + r*.28, sy - r*.28); c.lineTo(sx + r, sy); c.lineTo(sx + r*.28, sy + r*.28); c.lineTo(sx, sy + r); c.lineTo(sx - r*.28, sy + r*.28); c.lineTo(sx - r, sy); c.lineTo(sx - r*.28, sy - r*.28); c.closePath(); c.fill();
  c.restore();
}
window.S60Kody = {redeem: redeem, lives: function(){ return S.lives; }, useLife: useLife, hat: function(){ return S.hat; }, hatOn: function(){ return S.hat && S.hatOn; }, setHatOn: setHatOn,
  mount: mount, offerLife: offerLife, drawHat: drawHat, on: function(f){ ls.push(f); }, t: function(lang){ return L(lang); }, norm: norm, dailyCode: dailyCode, todayKey: todayKey, _data: DATA};
})();
