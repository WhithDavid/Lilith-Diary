using System;
using System.IO;
using System.Linq;
using System.Web.Script.Serialization;
using System.Collections.Generic;
using Windows.Media.SpeechSynthesis;
class VoiceMaker {
 static void Main(){
  var lines = new JavaScriptSerializer().Deserialize<Dictionary<string,string>>(File.ReadAllText("lines.json"));
  Directory.CreateDirectory("voices");
  using(var tts=new SpeechSynthesizer()){
   tts.Voice=SpeechSynthesizer.AllVoices.First(x=>x.DisplayName.Contains("Yaoyao"));
   tts.Options.SpeakingRate=1.015;
   tts.Options.AudioPitch=1.16;
   foreach(var item in lines){
    if(!System.Text.RegularExpressions.Regex.IsMatch(item.Key,"^[a-zA-Z0-9]+$"))throw new ArgumentException();
    var op=tts.SynthesizeTextToStreamAsync(item.Value);
    while(op.Status==Windows.Foundation.AsyncStatus.Started)System.Threading.Thread.Sleep(10);
    using(var stream=op.GetResults())
    using(var reader=new Windows.Storage.Streams.DataReader(stream.GetInputStreamAt(0))){
     var read=reader.LoadAsync((uint)stream.Size);
     while(read.Status==Windows.Foundation.AsyncStatus.Started)System.Threading.Thread.Sleep(5);
     var bytes=new byte[read.GetResults()];
     reader.ReadBytes(bytes);
     File.WriteAllBytes(Path.Combine("voices",item.Key+".wav"),bytes);
    }
   }
   Console.WriteLine(tts.Voice.DisplayName+" clips "+lines.Count);
  }
 }
}
